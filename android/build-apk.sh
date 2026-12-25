#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SDK_DIR="${ANDROID_HOME:-/opt/android-sdk}"
BUILD_TOOLS="${SDK_DIR}/build-tools/35.0.0"
ANDROID_JAR="${SDK_DIR}/platforms/android-35/android.jar"

BUILD_DIR="${SCRIPT_DIR}/build"
LIBS_DIR="${BUILD_DIR}/libs"
GEN_DIR="${BUILD_DIR}/gen"
OBJ_DIR="${BUILD_DIR}/obj"
RES_OUT="${BUILD_DIR}/res_compiled"
DEX_DIR="${BUILD_DIR}/dex"

rm -rf "${BUILD_DIR}"
mkdir -p "${LIBS_DIR}" "${GEN_DIR}" "${OBJ_DIR}" "${RES_OUT}" "${DEX_DIR}"

echo "==> Downloading AndroidX Browser dependencies from Google Maven..."
fetch_aar_jar() {
  local name="$1"
  local url="$2"
  curl -fsSL "${url}" -o "${LIBS_DIR}/${name}.aar"
  unzip -qo -j "${LIBS_DIR}/${name}.aar" classes.jar -d "${LIBS_DIR}"
  mv "${LIBS_DIR}/classes.jar" "${LIBS_DIR}/${name}.jar"
}

fetch_aar_jar "browser" "https://dl.google.com/dl/android/maven2/androidx/browser/browser/1.8.0/browser-1.8.0.aar"
fetch_aar_jar "core" "https://dl.google.com/dl/android/maven2/androidx/core/core/1.13.1/core-1.13.1.aar"
curl -fsSL "https://dl.google.com/dl/android/maven2/androidx/annotation/annotation/1.8.0/annotation-1.8.0.jar" -o "${LIBS_DIR}/annotation.jar"
curl -fsSL "https://dl.google.com/dl/android/maven2/androidx/collection/collection/1.1.0/collection-1.1.0.jar" -o "${LIBS_DIR}/collection.jar"
curl -fsSL "https://dl.google.com/dl/android/maven2/androidx/concurrent/concurrent-futures/1.1.0/concurrent-futures-1.1.0.jar" -o "${LIBS_DIR}/concurrent-futures.jar"

# Minimal ListenableFuture stub (compiled cleanly without Maven Central)
mkdir -p "${GEN_DIR}/com/google/common/util/concurrent"
cat > "${GEN_DIR}/com/google/common/util/concurrent/ListenableFuture.java" <<'JAVA'
package com.google.common.util.concurrent;
import java.util.concurrent.Executor;
import java.util.concurrent.Future;
public interface ListenableFuture<V> extends Future<V> {
    void addListener(Runnable listener, Executor executor);
}
JAVA

echo "==> Compiling Android resources with aapt2..."
"${BUILD_TOOLS}/aapt2" compile --dir "${SCRIPT_DIR}/app/src/main/res" -o "${RES_OUT}/resources.zip"

echo "==> Linking resources and manifest with aapt2..."
"${BUILD_TOOLS}/aapt2" link \
  -o "${BUILD_DIR}/app-unaligned.apk" \
  -I "${ANDROID_JAR}" \
  --manifest "${SCRIPT_DIR}/app/src/main/AndroidManifest.xml" \
  --java "${GEN_DIR}" \
  -R "${RES_OUT}/resources.zip" \
  --auto-add-overlay

echo "==> Compiling Java sources with javac..."
CLASSPATH="${ANDROID_JAR}:${LIBS_DIR}/browser.jar:${LIBS_DIR}/core.jar:${LIBS_DIR}/annotation.jar:${LIBS_DIR}/collection.jar:${LIBS_DIR}/concurrent-futures.jar"
javac \
  --release 11 \
  -cp "${CLASSPATH}" \
  -d "${OBJ_DIR}" \
  "${GEN_DIR}/com/google/common/util/concurrent/ListenableFuture.java" \
  "${GEN_DIR}/com/brentandrei/macroforge/R.java" \
  "${SCRIPT_DIR}/app/src/main/java/com/brentandrei/macroforge/MainActivity.java"

echo "==> Packaging DEX with d8..."
jar cf "${BUILD_DIR}/app-classes.jar" -C "${OBJ_DIR}" .
"${BUILD_TOOLS}/d8" \
  --release \
  --min-api 23 \
  --lib "${ANDROID_JAR}" \
  --output "${DEX_DIR}" \
  "${BUILD_DIR}/app-classes.jar" \
  "${LIBS_DIR}/browser.jar" \
  "${LIBS_DIR}/core.jar" \
  "${LIBS_DIR}/annotation.jar" \
  "${LIBS_DIR}/collection.jar" \
  "${LIBS_DIR}/concurrent-futures.jar"

echo "==> Adding classes.dex to APK..."
(cd "${DEX_DIR}" && zip -q "${BUILD_DIR}/app-unaligned.apk" classes*.dex)

echo "==> Aligning APK with zipalign..."
"${BUILD_TOOLS}/zipalign" -f -p 4 "${BUILD_DIR}/app-unaligned.apk" "${BUILD_DIR}/app-aligned.apk"

echo "==> Signing APK with apksigner..."
OUT_APK="/home/antigravity/MacroForge-v1.0.0.apk"
"${BUILD_TOOLS}/apksigner" sign \
  --ks "${SCRIPT_DIR}/macroforge-release.jks" \
  --ks-key-alias macroforge \
  --ks-pass pass:macroforge2026 \
  --key-pass pass:macroforge2026 \
  --out "${OUT_APK}" \
  "${BUILD_DIR}/app-aligned.apk"

echo "==> Verifying APK signature and metadata..."
"${BUILD_TOOLS}/apksigner" verify --print-certs "${OUT_APK}"
"${BUILD_TOOLS}/aapt2" dump badging "${OUT_APK}" | head -n 12 || true
ls -lh "${OUT_APK}"

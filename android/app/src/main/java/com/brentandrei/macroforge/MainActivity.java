package com.brentandrei.macroforge;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;

import androidx.browser.customtabs.CustomTabColorSchemeParams;
import androidx.browser.customtabs.CustomTabsClient;
import androidx.browser.customtabs.CustomTabsServiceConnection;
import androidx.browser.customtabs.CustomTabsSession;
import androidx.browser.trusted.TrustedWebActivityIntentBuilder;

import java.util.Arrays;
import java.util.List;

public class MainActivity extends Activity {
    private static final String APP_URL = "https://macroforge-zhrf2bgqja-as.a.run.app";
    private static final String STATE_LAUNCHED = "twa_launched";

    private CustomTabsServiceConnection mConnection;
    private boolean mLaunched = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (savedInstanceState != null && savedInstanceState.getBoolean(STATE_LAUNCHED, false)) {
            finish();
            return;
        }

        Uri targetUri = getIntent() != null && getIntent().getData() != null
                ? getIntent().getData()
                : Uri.parse(APP_URL);

        List<String> preferredBrowsers = Arrays.asList(
                "com.android.chrome",
                "com.chrome.beta",
                "com.chrome.dev",
                "com.microsoft.emmx",
                "com.brave.browser",
                "com.sec.android.app.sbrowser"
        );

        String browserPackage = CustomTabsClient.getPackageName(this, preferredBrowsers, false);
        if (browserPackage == null) {
            browserPackage = CustomTabsClient.getPackageName(this, null);
        }

        if (browserPackage != null) {
            bindAndLaunchTwa(browserPackage, targetUri);
        } else {
            launchBrowserFallback(targetUri);
        }
    }

    private void bindAndLaunchTwa(final String browserPackage, final Uri targetUri) {
        mConnection = new CustomTabsServiceConnection() {
            @Override
            public void onCustomTabsServiceConnected(ComponentName name, CustomTabsClient client) {
                if (mLaunched || isFinishing()) {
                    return;
                }
                client.warmup(0L);
                CustomTabsSession session = client.newSession(null);
                if (session == null) {
                    launchBrowserFallback(targetUri);
                    return;
                }

                CustomTabColorSchemeParams colorParams = new CustomTabColorSchemeParams.Builder()
                        .setToolbarColor(Color.parseColor("#0F172A"))
                        .setNavigationBarColor(Color.parseColor("#FFFFFF"))
                        .build();

                TrustedWebActivityIntentBuilder builder = new TrustedWebActivityIntentBuilder(targetUri)
                        .setDefaultColorSchemeParams(colorParams);

                mLaunched = true;
                builder.build(session).launchTrustedWebActivity(MainActivity.this);
            }

            @Override
            public void onServiceDisconnected(ComponentName name) {
                // No-op
            }
        };

        boolean bound = CustomTabsClient.bindCustomTabsService(this, browserPackage, mConnection);
        if (!bound) {
            mConnection = null;
            launchBrowserFallback(targetUri);
        }
    }

    private void launchBrowserFallback(Uri targetUri) {
        mLaunched = true;
        Intent intent = new Intent(Intent.ACTION_VIEW, targetUri);
        startActivity(intent);
        finish();
    }

    @Override
    protected void onRestart() {
        super.onRestart();
        if (mLaunched) {
            finish();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        outState.putBoolean(STATE_LAUNCHED, mLaunched);
    }

    @Override
    protected void onDestroy() {
        if (mConnection != null) {
            try {
                unbindService(mConnection);
            } catch (IllegalArgumentException ignored) {
                // Already unbound
            }
            mConnection = null;
        }
        super.onDestroy();
    }
}

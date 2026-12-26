import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

// Android Digital Asset Links for fullscreen Trusted Web Activity (APK)
app.get('/.well-known/assetlinks.json', (_req, res) => {
  res.json([
    {
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: 'com.brentandrei.macroforge',
        sha256_cert_fingerprints: [
          '34:38:9F:F0:FE:3E:F0:1C:08:9D:A5:EA:A1:78:6B:28:23:7E:4E:EF:F9:5E:D0:DA:24:2C:5E:D0:1C:B9:F9:12',
        ],
      },
    },
  ]);
});

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    geminiServerConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// Public direct APK download endpoints
const sendPublicApk = (_req, res) => {
  const apkPath = path.join(__dirname, 'dist', 'downloads', 'MacroForge-v1.0.0.apk');
  res.setHeader('Content-Type', 'application/vnd.android.package-archive');
  res.download(apkPath, 'MacroForge-v1.0.0.apk');
};
app.get('/download/MacroForge-v1.0.0.apk', sendPublicApk);
app.get('/download/apk', sendPublicApk);

// Helper to call Google Gemini API when a server or user-supplied API key is available
async function callGeminiJson(apiKey, prompt) {
  const endpoint =
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
  const response = await fetch(`${endpoint}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    let msg = `Gemini API error (${response.status})`;
    try {
      const parsed = JSON.parse(errText);
      if (parsed?.error?.message) msg = parsed.error.message;
    } catch {
      // ignore parse failure
    }
    throw new Error(msg);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned an empty response.');
  return JSON.parse(text);
}

// Gemini-powered food nutrition lookup (supports queries like "white rice 250g" or "chicken adobo 1 cup")
app.post('/api/ai/food-lookup', async (req, res) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!query || query.length > 200) {
      return res.status(400).json({ error: 'Please provide a food query up to 200 characters.' });
    }

    const headerKey =
      typeof req.headers['x-gemini-api-key'] === 'string'
        ? req.headers['x-gemini-api-key'].trim()
        : '';
    const apiKey = headerKey || process.env.GEMINI_API_KEY || '';

    if (!apiKey) {
      return res.status(400).json({
        error: 'No Gemini API key configured. Add a Gemini API key in AI Settings or use the instant built-in food lookup.',
        needsKey: true,
      });
    }

    const prompt = `You are a certified sports nutritionist using USDA FoodData Central values.
Parse this food query and return accurate total macros for the EXACT requested portion (default to 100g if no weight/portion is specified):
Query: "${query}"

Return STRICT JSON matching this exact schema:
{
  "name": "Clean concise food name including prep method if mentioned (e.g. White Rice, cooked)",
  "grams": 250,
  "quantityLabel": "250 g",
  "calories": 325,
  "protein": 6.8,
  "carbs": 70.5,
  "fat": 0.7,
  "fiber": 1.0,
  "notes": "Brief 1-sentence note on assumption (e.g. cooked steamed white rice)"
}
All numeric fields must be non-negative numbers rounded to 1 decimal place (calories integer).`;

    const result = await callGeminiJson(apiKey, prompt);
    const grams = Math.max(1, Math.min(10000, Number(result.grams) || 100));
    return res.json({
      name: String(result.name || query).slice(0, 120),
      grams: Math.round(grams * 10) / 10,
      quantityLabel: String(result.quantityLabel || `${grams} g`).slice(0, 60),
      calories: Math.max(0, Math.round(Number(result.calories) || 0)),
      protein: Math.max(0, Math.round((Number(result.protein) || 0) * 10) / 10),
      carbs: Math.max(0, Math.round((Number(result.carbs) || 0) * 10) / 10),
      fat: Math.max(0, Math.round((Number(result.fat) || 0) * 10) / 10),
      fiber: Math.max(0, Math.round((Number(result.fiber) || 0) * 10) / 10),
      notes: typeof result.notes === 'string' ? result.notes.slice(0, 220) : '',
      source: 'gemini',
    });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : 'Failed to look up food with Gemini.',
    });
  }
});

// Gemini-powered recipe macro & cooking-method advisor
app.post('/api/ai/recipe-analyze', async (req, res) => {
  try {
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    const cookingMethod =
      typeof req.body?.cookingMethod === 'string' ? req.body.cookingMethod.trim() : '';
    const spiceBlend =
      typeof req.body?.spiceBlend === 'string' ? req.body.spiceBlend.trim() : '';

    if (!description || description.length > 500) {
      return res.status(400).json({ error: 'Please describe your dish (up to 500 characters).' });
    }

    const headerKey =
      typeof req.headers['x-gemini-api-key'] === 'string'
        ? req.headers['x-gemini-api-key'].trim()
        : '';
    const apiKey = headerKey || process.env.GEMINI_API_KEY || '';

    if (!apiKey) {
      return res.status(400).json({
        error: 'No Gemini API key configured. Add a Gemini API key in AI Settings to generate AI recipe breakdowns.',
        needsKey: true,
      });
    }

    const prompt = `You are a culinary nutritionist. Break down this homemade dish into realistic weighed ingredients with USDA macros, accounting for the cooking method and seasoning blend.
Dish description: "${description}"
Preferred cooking method: "${cookingMethod || 'choose best fit'}"
Seasoning / spice blend: "${spiceBlend || 'standard seasoning'}"

Return STRICT JSON matching this schema:
{
  "name": "Appetizing recipe title (max 80 chars)",
  "cookingMethod": "Air-Fried | Grilled | Pan-Seared | Baked | Steamed | Boiled | Stir-Fried | Deep-Fried",
  "spiceBlend": "Short seasoning blend list",
  "servings": 2,
  "notes": "Short 2-3 sentence step-by-step cooking instructions & tips",
  "ingredients": [
    {
      "name": "Chicken Breast, raw",
      "grams": 400,
      "calories": 480,
      "protein": 90,
      "carbs": 0,
      "fat": 10.4,
      "fiber": 0
    }
  ]
}
Keep ingredients between 2 and 12 items. Include any cooking oil or marinade sauces as ingredients if appropriate.`;

    const result = await callGeminiJson(apiKey, prompt);
    const ingredients = Array.isArray(result.ingredients)
      ? result.ingredients.slice(0, 20).map((ing) => ({
          name: String(ing.name || 'Ingredient').slice(0, 100),
          grams: Math.max(1, Math.round((Number(ing.grams) || 50) * 10) / 10),
          calories: Math.max(0, Math.round(Number(ing.calories) || 0)),
          protein: Math.max(0, Math.round((Number(ing.protein) || 0) * 10) / 10),
          carbs: Math.max(0, Math.round((Number(ing.carbs) || 0) * 10) / 10),
          fat: Math.max(0, Math.round((Number(ing.fat) || 0) * 10) / 10),
          fiber: Math.max(0, Math.round((Number(ing.fiber) || 0) * 10) / 10),
        }))
      : [];

    return res.json({
      name: String(result.name || 'Custom Recipe').slice(0, 120),
      cookingMethod: String(result.cookingMethod || cookingMethod || 'Pan-Seared').slice(0, 40),
      spiceBlend: String(result.spiceBlend || spiceBlend || 'Garlic & Herb').slice(0, 200),
      servings: Math.max(1, Math.min(20, Math.round(Number(result.servings) || 2))),
      notes: String(result.notes || '').slice(0, 1000),
      ingredients,
    });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : 'Failed to analyze recipe with Gemini.',
    });
  }
});

// Serve static Vite build output
const distDir = path.join(__dirname, 'dist');
app.use(express.static(distDir));
app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

const PORT = parseInt(process.env.PORT || '8080', 10);
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(PORT, HOST, () => {
  console.log(`MacroForge listening on http://localhost:${PORT}`);
});

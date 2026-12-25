# MacroForge — Calorie, TDEE, Recipe & Workout Tracker

Personal all-in-one fitness tracking web app for calories, macros, custom homemade recipes, and progressive-overload strength training.

## Features

- **TDEE & Goal Calculator**: Mifflin-St Jeor (and optional Katch-McArdle when body fat % is entered) with tailored daily targets for **Aggressive Cut**, **Lean Cut**, **Maintain & Recomp**, **Lean Bulk**, and **Classic Bulk**.
- **Smart Food Macro Lookup**: Type natural queries like `white rice 250 g`, `chicken breast 200g`, `3 eggs`, or `1 scoop whey` for instant macro breakdowns (Calories, Protein, Carbs, Fat, Fiber) using a built-in nutrition database covering everyday staples & Filipino dishes.
- **Optional Gemini AI Food & Recipe Search**: Connect a Gemini API key (either via `GEMINI_API_KEY` env var on the server or in the in-app Gemini AI settings modal) to look up any restaurant meal or break down custom recipe descriptions with AI.
- **Custom Recipe & Cooking Method Builder**: Save your own chicken blends, marinades, and meal preps with automatic cooking-method oil adjustments (`Air-Fried`, `Grilled`, `Baked`, `Steamed`, `Boiled`, `Pan-Seared`, `Stir-Fried`, `Deep-Fried`) and 1-click meal logging.
- **Workout Tracker with Weight Memory (kg)**: Pick from split templates (`Push`, `Pull`, `Legs`, `Upper`, `Full Body`) or individual exercises, log sets/reps/kg with a built-in rest timer, and automatically see your **last session's kg & reps**, PR pace, and next-session overload target.
- **Hydration & Morning Weight Check-In**: Track daily water intake against your weight-adjusted goal and log body weight trends over time.

## Local Development

```bash
# Install dependencies (Bun or npm)
bun install

# Build the frontend and run the Express server
bun run build
npm start
```

Open `http://localhost:8080`.

### Optional Gemini Server Key

To enable Gemini AI food/recipe search server-side without entering a key in the UI:

```bash
GEMINI_API_KEY="your-key" npm start
```

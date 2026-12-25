import React, { useMemo, useState } from 'react';
import {
  ChefHat,
  Flame,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import type { MealType, Recipe, RecipeIngredient } from '../types';
import {
  COOKING_METHODS,
  SPICE_BLEND_PRESETS,
  parseFoodQuery,
} from '../data/nutritionDb';

interface RecipesPanelProps {
  recipes: Recipe[];
  geminiApiKey: string;
  geminiServerConfigured: boolean;
  onOpenGeminiSettings: () => void;
  onSaveRecipe: (
    recipe: Omit<Recipe, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onDeleteRecipe: (id: string) => Promise<void>;
  onLogRecipeToDay: (recipe: Recipe, servingsEaten: number, mealType: MealType) => Promise<void>;
}

export const RecipesPanel: React.FC<RecipesPanelProps> = ({
  recipes,
  geminiApiKey,
  geminiServerConfigured,
  onOpenGeminiSettings,
  onSaveRecipe,
  onDeleteRecipe,
  onLogRecipeToDay,
}) => {
  const [name, setName] = useState('');
  const [cookingMethod, setCookingMethod] = useState<string>(COOKING_METHODS[0].id);
  const [spiceBlend, setSpiceBlend] = useState<string>(SPICE_BLEND_PRESETS[0]);
  const [servings, setServings] = useState<string>('2');
  const [notes, setNotes] = useState('');
  const [ingredients, setIngredients] = useState<RecipeIngredient[]>([]);

  // Ingredient quick search
  const [ingQuery, setIngQuery] = useState('');

  // Gemini recipe generator
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Per-recipe quick log state
  const [logMealType, setLogMealType] = useState<MealType>('lunch');

  const parsedIng = useMemo(() => parseFoodQuery(ingQuery), [ingQuery]);
  const selectedMethodMeta =
    COOKING_METHODS.find((m) => m.id === cookingMethod) || COOKING_METHODS[0];
  const parsedServings = Math.max(1, Math.min(50, Number(servings) || 1));

  // Compute totals including cooking method oil adjustment
  const totals = useMemo(() => {
    const base = ingredients.reduce(
      (acc, i) => ({
        grams: acc.grams + i.grams,
        calories: acc.calories + i.calories,
        protein: acc.protein + i.protein,
        carbs: acc.carbs + i.carbs,
        fat: acc.fat + i.fat,
        fiber: acc.fiber + i.fiber,
      }),
      { grams: 0, calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
    );

    const oilCal = Math.round(selectedMethodMeta.oilCaloriesPerServing * parsedServings);
    const oilFat = Math.round(selectedMethodMeta.oilFatPerServingG * parsedServings * 10) / 10;

    return {
      oilCal,
      oilFat,
      totalGrams: Math.max(1, Math.round(base.grams)),
      totalCalories: Math.round(base.calories + oilCal),
      totalProtein: Math.round(base.protein * 10) / 10,
      totalCarbs: Math.round(base.carbs * 10) / 10,
      totalFat: Math.round((base.fat + oilFat) * 10) / 10,
      totalFiber: Math.round(base.fiber * 10) / 10,
    };
  }, [ingredients, selectedMethodMeta, parsedServings]);

  const handleAddIngredient = () => {
    if (!parsedIng.primary) return;
    const p = parsedIng.primary;
    setIngredients((prev) => [
      ...prev,
      {
        name: p.name,
        grams: p.grams,
        calories: p.calories,
        protein: p.protein,
        carbs: p.carbs,
        fat: p.fat,
        fiber: p.fiber,
      },
    ]);
    setIngQuery('');
  };

  const handleLoadStarterChickenExample = () => {
    setName('Smoky Garlic Paprika Air-Fried Chicken');
    setCookingMethod('Air-Fried');
    setSpiceBlend('Garlic, Paprika & Black Pepper');
    setServings('2');
    setNotes(
      'Coat chicken breast cubes in garlic powder, smoked paprika, cracked pepper, and 1 tsp olive oil. Air-fry at 195°C for 14 minutes, shaking halfway through.'
    );
    const chicken = parseFoodQuery('raw chicken breast 450g').primary;
    const oil = parseFoodQuery('1 tsp olive oil').primary;
    const garlic = parseFoodQuery('garlic 10g').primary;
    const list: RecipeIngredient[] = [];
    for (const item of [chicken, oil, garlic]) {
      if (item) {
        list.push({
          name: item.name,
          grams: item.grams,
          calories: item.calories,
          protein: item.protein,
          carbs: item.carbs,
          fat: item.fat,
          fiber: item.fiber,
        });
      }
    }
    setIngredients(list);
  };

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (geminiApiKey) {
        headers['X-Gemini-Api-Key'] = geminiApiKey;
      }
      const res = await fetch('/api/ai/recipe-analyze', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          description: aiPrompt.trim(),
          cookingMethod,
          spiceBlend,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.needsKey) onOpenGeminiSettings();
        setAiError(data.error || 'Could not analyze recipe with Gemini.');
        return;
      }
      setName(data.name || '');
      if (data.cookingMethod) setCookingMethod(data.cookingMethod);
      if (data.spiceBlend) setSpiceBlend(data.spiceBlend);
      if (data.servings) setServings(String(data.servings));
      if (data.notes) setNotes(data.notes);
      if (Array.isArray(data.ingredients)) setIngredients(data.ingredients);
      setAiPrompt('');
    } catch {
      setAiError('Network error while contacting Gemini recipe analyzer.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || ingredients.length === 0) return;
    setSaving(true);
    try {
      await onSaveRecipe({
        name: name.trim().slice(0, 120),
        cookingMethod: cookingMethod.slice(0, 40),
        spiceBlend: spiceBlend.trim().slice(0, 200) || 'Classic Seasoning',
        servings: parsedServings,
        notes: notes.trim().slice(0, 1000),
        ingredients,
        cookingOilCalories: totals.oilCal,
        cookingOilFat: totals.oilFat,
        totalCalories: totals.totalCalories,
        totalProtein: totals.totalProtein,
        totalCarbs: totals.totalCarbs,
        totalFat: totals.totalFat,
        totalFiber: totals.totalFiber,
        totalGrams: totals.totalGrams,
      });
      setName('');
      setNotes('');
      setIngredients([]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">
            Custom Meal Prep & Cooking Lab
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Recipe & Spice Blend Builder
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Save your homemade chicken blends, marinades, and cooking methods with automatic oil & per-serving macro math.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadStarterChickenExample}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 sm:self-auto"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Load Example Chicken Recipe
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Recipe Builder Form */}
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7"
        >
          {/* Optional AI Recipe Breakdown */}
          <div className="rounded-xl border border-violet-200/80 bg-violet-50/50 p-4">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-violet-900">
                <Sparkles className="h-3.5 w-3.5 text-violet-600" />
                Describe your dish for Gemini AI Breakdown (optional)
              </div>
              {!geminiApiKey && !geminiServerConfigured && (
                <button
                  type="button"
                  onClick={onOpenGeminiSettings}
                  className="text-[11px] font-bold text-violet-700 underline"
                >
                  Connect Gemini Key
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder='e.g. "500g chicken thighs marinated in lemon pepper, garlic, soy sauce, pan-seared"'
                className="flex-1 rounded-lg border border-violet-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAiGenerate}
                disabled={!aiPrompt.trim() || aiLoading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-violet-700 disabled:opacity-50"
              >
                {aiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Generate'}
              </button>
            </div>
            {aiError && <p className="mt-2 text-xs text-rose-700">{aiError}</p>}
          </div>

          {/* Name & Servings */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Recipe Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Cajun Air-Fried Chicken Breast"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Servings
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                className="font-mono-num w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Cooking Method */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              How Was It Cooked?
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {COOKING_METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setCookingMethod(m.id)}
                  className={`rounded-xl border px-3 py-2 text-left transition ${
                    cookingMethod === m.id
                      ? 'border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-500/20'
                      : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="text-xs font-bold">{m.label}</div>
                  <div className="font-mono-num text-[10px] text-slate-500">
                    +{m.oilCaloriesPerServing} kcal/srv
                  </div>
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              <Flame className="mr-1 inline h-3.5 w-3.5 text-amber-500" />
              {selectedMethodMeta.description}
            </p>
          </div>

          {/* Spice / Seasoning Blend */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Spice / Seasoning Blend
            </label>
            <input
              type="text"
              value={spiceBlend}
              onChange={(e) => setSpiceBlend(e.target.value)}
              placeholder="e.g. Garlic powder, smoked paprika, cumin, cayenne, sea salt"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SPICE_BLEND_PRESETS.map((blend) => (
                <button
                  key={blend}
                  type="button"
                  onClick={() => setSpiceBlend(blend)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    spiceBlend === blend
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {blend}
                </button>
              ))}
            </div>
          </div>

          {/* Add Ingredients */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Ingredients (type name + grams)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={ingQuery}
                  onChange={(e) => setIngQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddIngredient();
                    }
                  }}
                  placeholder='e.g. "raw chicken breast 500g", "soy sauce 2 tbsp", "honey 1 tbsp"'
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-9 text-sm focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleAddIngredient}
                disabled={!parsedIng.primary}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>

            {parsedIng.primary && (
              <div className="mt-2 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                <span>
                  Match: <strong>{parsedIng.primary.name}</strong> ({parsedIng.primary.quantityLabel})
                </span>
                <span className="font-mono-num font-bold">
                  {parsedIng.primary.calories} kcal · P {parsedIng.primary.protein}g · C{' '}
                  {parsedIng.primary.carbs}g · F {parsedIng.primary.fat}g
                </span>
              </div>
            )}

            {/* Ingredient rows */}
            {ingredients.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {ingredients.map((ing, idx) => (
                  <div
                    key={`${ing.name}-${idx}`}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-800">{ing.name}</span>
                      <span className="font-mono-num ml-2 text-slate-500">{ing.grams}g</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num text-slate-600">
                        {ing.calories} kcal · P {ing.protein}g · C {ing.carbs}g · F {ing.fat}g
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setIngredients((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cooking Notes */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Cooking Steps & Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Marinate 30 mins, air-fry 195°C for 14 mins, rest 5 mins before slicing..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Live Per-Serving & Batch Macro Summary */}
          <div className="rounded-xl border border-slate-200 bg-slate-900 p-4 text-white">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Per Serving (1 of {parsedServings})</span>
              <span className="font-mono-num">
                Full Batch: {totals.totalCalories} kcal ({totals.totalGrams}g)
              </span>
            </div>
            <div className="font-mono-num mt-2 grid grid-cols-4 gap-2 text-center">
              <div className="rounded-lg bg-white/10 p-2">
                <div className="text-[10px] text-slate-300">Calories</div>
                <div className="text-lg font-extrabold text-emerald-400">
                  {Math.round(totals.totalCalories / parsedServings)}
                </div>
              </div>
              <div className="rounded-lg bg-white/10 p-2">
                <div className="text-[10px] text-slate-300">Protein</div>
                <div className="text-lg font-extrabold text-sky-400">
                  {Math.round((totals.totalProtein / parsedServings) * 10) / 10}g
                </div>
              </div>
              <div className="rounded-lg bg-white/10 p-2">
                <div className="text-[10px] text-slate-300">Carbs</div>
                <div className="text-lg font-extrabold text-amber-400">
                  {Math.round((totals.totalCarbs / parsedServings) * 10) / 10}g
                </div>
              </div>
              <div className="rounded-lg bg-white/10 p-2">
                <div className="text-[10px] text-slate-300">Fat</div>
                <div className="text-lg font-extrabold text-rose-400">
                  {Math.round((totals.totalFat / parsedServings) * 10) / 10}g
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving || !name.trim() || ingredients.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
          >
            <ChefHat className="h-4 w-4" />
            {saving ? 'Saving Recipe...' : 'Save Recipe to My Library'}
          </button>
        </form>

        {/* Right: Saved Recipes Library */}
        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">
              Saved Recipes ({recipes.length})
            </h2>
            <select
              value={logMealType}
              onChange={(e) => setLogMealType(e.target.value as MealType)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700"
            >
              <option value="breakfast">Log to Breakfast</option>
              <option value="lunch">Log to Lunch</option>
              <option value="dinner">Log to Dinner</option>
              <option value="snack">Log to Snacks</option>
            </select>
          </div>

          {recipes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <UtensilsCrossed className="mx-auto h-8 w-8 text-slate-300" />
              <div className="mt-2 text-sm font-bold text-slate-700">
                No saved recipes yet
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Build your favorite chicken blends and meal preps on the left, then log them in 1 click anytime.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recipes.map((recipe) => {
                const srv = Math.max(1, recipe.servings);
                const calPerSrv = Math.round(recipe.totalCalories / srv);
                const proPerSrv = Math.round((recipe.totalProtein / srv) * 10) / 10;
                const carbPerSrv = Math.round((recipe.totalCarbs / srv) * 10) / 10;
                const fatPerSrv = Math.round((recipe.totalFat / srv) * 10) / 10;

                return (
                  <div
                    key={recipe.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-slate-900">{recipe.name}</h3>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                            {recipe.cookingMethod}
                          </span>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                            {recipe.spiceBlend}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteRecipe(recipe.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Delete ${recipe.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="font-mono-num mt-3 flex flex-wrap gap-2 text-xs font-bold">
                      <span className="rounded-lg bg-emerald-50 px-2 py-1 text-emerald-700">
                        {calPerSrv} kcal / srv
                      </span>
                      <span className="rounded-lg bg-blue-50 px-2 py-1 text-blue-700">
                        P {proPerSrv}g
                      </span>
                      <span className="rounded-lg bg-amber-50 px-2 py-1 text-amber-700">
                        C {carbPerSrv}g
                      </span>
                      <span className="rounded-lg bg-rose-50 px-2 py-1 text-rose-700">
                        F {fatPerSrv}g
                      </span>
                    </div>

                    {recipe.notes && (
                      <p className="mt-2.5 text-xs text-slate-600">{recipe.notes}</p>
                    )}

                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-[11px] text-slate-400">
                        {recipe.ingredients.length} ingredients · {recipe.servings} servings
                      </span>
                      <button
                        type="button"
                        onClick={() => onLogRecipeToDay(recipe, 1, logMealType)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Log 1 Serving
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

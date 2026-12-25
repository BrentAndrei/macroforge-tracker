import React, { useMemo, useState } from 'react';
import {
  Calendar,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Flame,
  Loader2,
  Plus,
  Scale,
  Search,
  Sparkles,
  Trash2,
  Utensils,
} from 'lucide-react';
import type {
  DailyCheckin,
  FoodLog,
  MealType,
  NutritionEstimate,
  Recipe,
  UserProfile,
} from '../types';
import { parseFoodQuery } from '../data/nutritionDb';

interface DashboardPanelProps {
  selectedDate: string;
  onChangeDate: (date: string) => void;
  profile: UserProfile | null;
  foodLogs: FoodLog[];
  recipes: Recipe[];
  todayCheckin: DailyCheckin | null;
  recentCheckins: DailyCheckin[];
  geminiApiKey: string;
  geminiServerConfigured: boolean;
  onOpenGeminiSettings: () => void;
  onGoToTdee: () => void;
  onLogFood: (entry: Omit<FoodLog, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>;
  onDeleteFood: (id: string) => Promise<void>;
  onUpdateCheckin: (patch: {
    waterMl?: number;
    weightKg?: number;
    notes?: string;
  }) => Promise<void>;
}

const MEAL_SECTIONS: { id: MealType; label: string; emoji: string }[] = [
  { id: 'breakfast', label: 'Breakfast', emoji: '☀️' },
  { id: 'lunch', label: 'Lunch', emoji: '🍱' },
  { id: 'dinner', label: 'Dinner', emoji: '🍽️' },
  { id: 'snack', label: 'Snacks & Shakes', emoji: '🥤' },
];

const QUICK_EXAMPLES = [
  'white rice 250g',
  'chicken breast 200g',
  '3 eggs',
  '1 scoop whey protein',
  'oats 80g',
  '1 banana',
];

function shiftDate(iso: string, deltaDays: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export const DashboardPanel: React.FC<DashboardPanelProps> = ({
  selectedDate,
  onChangeDate,
  profile,
  foodLogs,
  recipes,
  todayCheckin,
  recentCheckins,
  geminiApiKey,
  geminiServerConfigured,
  onOpenGeminiSettings,
  onGoToTdee,
  onLogFood,
  onDeleteFood,
  onUpdateCheckin,
}) => {
  const [query, setQuery] = useState('');
  const [mealType, setMealType] = useState<MealType>('lunch');
  const [geminiResult, setGeminiResult] = useState<NutritionEstimate | null>(null);
  const [geminiLoading, setGeminiLoading] = useState(false);
  const [geminiError, setGeminiError] = useState<string | null>(null);
  const [showCustomForm, setShowCustomForm] = useState(false);

  // Custom manual food entry
  const [customName, setCustomName] = useState('');
  const [customGrams, setCustomGrams] = useState('100');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');
  const [customFiber, setCustomFiber] = useState('0');

  // Weight input
  const [weightInput, setWeightInput] = useState<string>(
    todayCheckin?.weightKg ? String(todayCheckin.weightKg) : ''
  );

  // Targets (fallback to sensible defaults before TDEE is saved)
  const targetCalories = profile?.targetCalories ?? 2200;
  const targetProtein = profile?.targetProtein ?? 150;
  const targetCarbs = profile?.targetCarbs ?? 240;
  const targetFat = profile?.targetFat ?? 65;
  const targetFiber = profile?.targetFiber ?? 30;
  const targetWaterMl = profile?.targetWaterMl ?? 2800;

  const dayLogs = useMemo(
    () => foodLogs.filter((l) => l.date === selectedDate),
    [foodLogs, selectedDate]
  );

  const totals = useMemo(() => {
    return dayLogs.reduce(
      (acc, item) => ({
        calories: acc.calories + item.calories,
        protein: Math.round((acc.protein + item.protein) * 10) / 10,
        carbs: Math.round((acc.carbs + item.carbs) * 10) / 10,
        fat: Math.round((acc.fat + item.fat) * 10) / 10,
        fiber: Math.round((acc.fiber + item.fiber) * 10) / 10,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
    );
  }, [dayLogs]);

  const parsedLocal = useMemo(() => parseFoodQuery(query), [query]);
  const activePreview: NutritionEstimate | null = geminiResult || parsedLocal.primary;

  const calPct = Math.min(100, Math.round((totals.calories / Math.max(1, targetCalories)) * 100));
  const calRemaining = targetCalories - totals.calories;

  // SVG ring geometry
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (calPct / 100) * circumference;

  const handleGeminiLookup = async () => {
    if (!query.trim()) return;
    setGeminiLoading(true);
    setGeminiError(null);
    setGeminiResult(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (geminiApiKey) {
        headers['X-Gemini-Api-Key'] = geminiApiKey;
      }
      const res = await fetch('/api/ai/food-lookup', {
        method: 'POST',
        headers,
        body: JSON.stringify({ query: query.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.needsKey) {
          onOpenGeminiSettings();
        }
        setGeminiError(data.error || 'Could not look up food with Gemini.');
        return;
      }
      setGeminiResult(data as NutritionEstimate);
    } catch {
      setGeminiError('Network error while contacting Gemini lookup.');
    } finally {
      setGeminiLoading(false);
    }
  };

  const handleAddEstimate = async (item: NutritionEstimate) => {
    await onLogFood({
      date: selectedDate,
      mealType,
      name: item.name,
      grams: item.grams,
      quantityLabel: item.quantityLabel,
      calories: item.calories,
      protein: item.protein,
      carbs: item.carbs,
      fat: item.fat,
      fiber: item.fiber,
      source: item.source,
    });
    setQuery('');
    setGeminiResult(null);
    setGeminiError(null);
  };

  const handleAddRecipeServing = async (recipe: Recipe) => {
    const factor = 1 / Math.max(1, recipe.servings);
    await onLogFood({
      date: selectedDate,
      mealType,
      name: `${recipe.name} (${recipe.cookingMethod})`.slice(0, 120),
      grams: Math.round(recipe.totalGrams * factor),
      quantityLabel: `1 serving (${Math.round(recipe.totalGrams * factor)} g)`,
      calories: Math.round(recipe.totalCalories * factor),
      protein: Math.round(recipe.totalProtein * factor * 10) / 10,
      carbs: Math.round(recipe.totalCarbs * factor * 10) / 10,
      fat: Math.round(recipe.totalFat * factor * 10) / 10,
      fiber: Math.round(recipe.totalFiber * factor * 10) / 10,
      source: 'recipe',
      recipeId: recipe.id,
    });
  };

  const handleAddCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const g = Math.max(1, Number(customGrams) || 100);
    await onLogFood({
      date: selectedDate,
      mealType,
      name: customName.trim().slice(0, 120),
      grams: g,
      quantityLabel: `${g} g`,
      calories: Math.max(0, Math.round(Number(customCalories) || 0)),
      protein: Math.max(0, Math.round((Number(customProtein) || 0) * 10) / 10),
      carbs: Math.max(0, Math.round((Number(customCarbs) || 0) * 10) / 10),
      fat: Math.max(0, Math.round((Number(customFat) || 0) * 10) / 10),
      fiber: Math.max(0, Math.round((Number(customFiber) || 0) * 10) / 10),
      source: 'custom',
    });
    setCustomName('');
    setCustomCalories('');
    setCustomProtein('');
    setCustomCarbs('');
    setCustomFat('');
    setShowCustomForm(false);
  };

  const waterMl = todayCheckin?.waterMl ?? 0;
  const waterPct = Math.min(100, Math.round((waterMl / Math.max(1, targetWaterMl)) * 100));

  const weightHistory = useMemo(
    () =>
      recentCheckins
        .filter((c) => typeof c.weightKg === 'number' && c.weightKg > 0)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-7),
    [recentCheckins]
  );

  // Smart coach message
  const proteinLeft = Math.max(0, Math.round(targetProtein - totals.protein));
  const coachTip = useMemo(() => {
    if (!profile) {
      return 'Set up your TDEE & Goal profile so your daily calorie, protein, and hydration targets match your exact body stats.';
    }
    if (proteinLeft > 40) {
      return `You still have ${proteinLeft}g protein left today — 150g grilled chicken breast (~46g P) or 1.5 scoops whey (~36g P) will close the gap cleanly.`;
    }
    if (calRemaining < -150) {
      return `You are ${Math.abs(calRemaining)} kcal above today's target. No stress — focus on hitting your water target and getting back on track tomorrow.`;
    }
    if (calRemaining > 0 && proteinLeft <= 20) {
      return `Great protein intake! You have ${calRemaining} kcal left for quality carbs or healthy fats to fuel your next training session.`;
    }
    return `Right on target for your ${profile.goal.replace('_', ' ')} plan! Consistency beats perfection every single week.`;
  }, [profile, proteinLeft, calRemaining]);

  return (
    <div className="space-y-6">
      {/* Header & Date Picker */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Daily Nutrition & Energy Log
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Today&apos;s Macro Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white p-1 shadow-2xs sm:self-auto">
          <button
            type="button"
            onClick={() => onChangeDate(shiftDate(selectedDate, -1))}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Previous day"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2 px-2">
            <Calendar className="h-4 w-4 text-emerald-600" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && onChangeDate(e.target.value)}
              className="font-mono-num text-sm font-bold text-slate-800 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => onChangeDate(shiftDate(selectedDate, 1))}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Next day"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Prompt to set TDEE if not configured yet */}
      {!profile && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-emerald-950">
                Personalize your Cut, Maintain, or Bulk calories
              </div>
              <div className="text-xs text-emerald-800">
                Answer 5 quick TDEE questions to replace default targets with your exact numbers.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoToTdee}
            className="shrink-0 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
          >
            Calculate My TDEE →
          </button>
        </div>
      )}

      {/* Top Overview Grid: Calorie Ring + Macros + Hydration/Weight */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Calorie Ring & Macro Progress */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-8">
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            {/* Ring */}
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
              <svg className="h-36 w-36 -rotate-90" viewBox="0 0 140 140">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  strokeWidth="12"
                  className="fill-none stroke-slate-100"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className={`fill-none transition-all duration-500 ${
                    calRemaining < 0 ? 'stroke-rose-500' : 'stroke-emerald-500'
                  }`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono-num text-2xl font-extrabold text-slate-900">
                  {totals.calories}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">
                  / {targetCalories} kcal
                </span>
                <span
                  className={`mt-0.5 text-[11px] font-bold ${
                    calRemaining < 0 ? 'text-rose-600' : 'text-emerald-600'
                  }`}
                >
                  {calRemaining >= 0
                    ? `${calRemaining} left`
                    : `${Math.abs(calRemaining)} over`}
                </span>
              </div>
            </div>

            {/* Macro Bars */}
            <div className="w-full flex-1 space-y-3.5">
              {[
                {
                  label: 'Protein',
                  value: totals.protein,
                  target: targetProtein,
                  bar: 'bg-blue-500',
                  text: 'text-blue-700',
                },
                {
                  label: 'Carbs',
                  value: totals.carbs,
                  target: targetCarbs,
                  bar: 'bg-amber-500',
                  text: 'text-amber-700',
                },
                {
                  label: 'Fat',
                  value: totals.fat,
                  target: targetFat,
                  bar: 'bg-rose-500',
                  text: 'text-rose-700',
                },
                {
                  label: 'Fiber',
                  value: totals.fiber,
                  target: targetFiber,
                  bar: 'bg-teal-500',
                  text: 'text-teal-700',
                },
              ].map((m) => {
                const pct = Math.min(100, Math.round((m.value / Math.max(1, m.target)) * 100));
                return (
                  <div key={m.label}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">{m.label}</span>
                      <span className="font-mono-num font-semibold text-slate-600">
                        <strong className={m.text}>{m.value}g</strong> / {m.target}g
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${m.bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Coach Tip */}
          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{coachTip}</span>
          </div>
        </div>

        {/* Right Side: Hydration & Weight Check-In */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4">
          {/* Water */}
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Droplets className="h-4 w-4 text-sky-500" />
                Hydration
              </div>
              <span className="font-mono-num text-xs font-bold text-sky-700">
                {(waterMl / 1000).toFixed(2)} / {(targetWaterMl / 1000).toFixed(1)} L
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-sky-100">
              <div
                className="h-full rounded-full bg-sky-500 transition-all duration-300"
                style={{ width: `${waterPct}%` }}
              />
            </div>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={() => onUpdateCheckin({ waterMl: waterMl + 250 })}
                className="flex-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100"
              >
                +250 ml
              </button>
              <button
                type="button"
                onClick={() => onUpdateCheckin({ waterMl: waterMl + 500 })}
                className="flex-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100"
              >
                +500 ml
              </button>
              {waterMl > 0 && (
                <button
                  type="button"
                  onClick={() => onUpdateCheckin({ waterMl: Math.max(0, waterMl - 250) })}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                >
                  -250
                </button>
              )}
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Weight Check-In */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Scale className="h-4 w-4 text-violet-500" />
                Morning Weight
              </div>
              {todayCheckin?.weightKg && (
                <span className="font-mono-num text-xs font-bold text-violet-700">
                  Logged: {todayCheckin.weightKg} kg
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.1"
                min={25}
                max={300}
                placeholder={profile ? `${profile.weightKg} kg` : 'e.g. 72.5'}
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="font-mono-num w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold focus:border-violet-500 focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const val = Number(weightInput);
                  if (val >= 25 && val <= 300) {
                    onUpdateCheckin({ weightKg: Math.round(val * 10) / 10 });
                  }
                }}
                className="shrink-0 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                Save kg
              </button>
            </div>
            {weightHistory.length > 0 && (
              <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5 text-[11px] text-slate-500">
                {weightHistory.map((w) => (
                  <span
                    key={w.date}
                    className="font-mono-num shrink-0 rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700"
                  >
                    {w.date.slice(5)}: {w.weightKg}kg
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Smart Food Search & Macro Breakdown Box */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Utensils className="h-4 w-4 text-emerald-600" />
            <h2 className="font-bold text-slate-900">
              Smart Food & Macro Lookup
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {MEAL_SECTIONS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMealType(m.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  mealType === m.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {m.emoji} {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search Input */}
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setGeminiResult(null);
                setGeminiError(null);
              }}
              placeholder='Try "white rice 250 g", "chicken breast 200g", "3 eggs", or any meal...'
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pr-4 pl-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <button
            type="button"
            onClick={handleGeminiLookup}
            disabled={!query.trim() || geminiLoading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-xs font-bold text-violet-800 transition hover:bg-violet-100 disabled:opacity-50"
          >
            {geminiLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {geminiApiKey || geminiServerConfigured ? 'Ask Gemini AI' : 'Search w/ Gemini'}
          </button>

          <button
            type="button"
            onClick={() => setShowCustomForm((v) => !v)}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" />
            Custom
          </button>
        </div>

        {/* Quick-try chips */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-400">Quick fill:</span>
          {QUICK_EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setQuery(ex);
                setGeminiResult(null);
                setGeminiError(null);
              }}
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
            >
              {ex}
            </button>
          ))}
        </div>

        {geminiError && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
            {geminiError}
          </div>
        )}

        {/* Live Parsed Macro Preview Card */}
        {activePreview && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold text-slate-900">
                    {activePreview.name}
                  </span>
                  <span className="font-mono-num rounded-md bg-white px-2 py-0.5 text-xs font-bold text-slate-700 shadow-2xs">
                    {activePreview.quantityLabel}
                  </span>
                  {activePreview.source === 'gemini' && (
                    <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700">
                      Gemini AI
                    </span>
                  )}
                </div>
                {activePreview.notes && (
                  <p className="mt-0.5 text-xs text-slate-600">{activePreview.notes}</p>
                )}

                <div className="font-mono-num mt-2.5 flex flex-wrap gap-2 text-xs font-bold">
                  <span className="rounded-lg bg-white px-2.5 py-1 text-emerald-700 shadow-2xs">
                    {activePreview.calories} kcal
                  </span>
                  <span className="rounded-lg bg-white px-2.5 py-1 text-blue-700 shadow-2xs">
                    Protein: {activePreview.protein}g
                  </span>
                  <span className="rounded-lg bg-white px-2.5 py-1 text-amber-700 shadow-2xs">
                    Carbs: {activePreview.carbs}g
                  </span>
                  <span className="rounded-lg bg-white px-2.5 py-1 text-rose-700 shadow-2xs">
                    Fat: {activePreview.fat}g
                  </span>
                  <span className="rounded-lg bg-white px-2.5 py-1 text-teal-700 shadow-2xs">
                    Fiber: {activePreview.fiber}g
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleAddEstimate(activePreview)}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                Add to {mealType}
              </button>
            </div>

            {/* Alternatives */}
            {!geminiResult && parsedLocal.alternatives.length > 0 && (
              <div className="mt-3 border-t border-emerald-200/70 pt-2.5">
                <div className="mb-1.5 text-[11px] font-semibold text-slate-500">
                  Other matches:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {parsedLocal.alternatives.slice(0, 4).map((alt) => (
                    <button
                      key={alt.name}
                      type="button"
                      onClick={() => handleAddEstimate(alt)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-emerald-400 hover:text-emerald-800"
                    >
                      + {alt.name} ({alt.calories} kcal, P {alt.protein}g)
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Custom Manual Entry Form */}
        {showCustomForm && (
          <form
            onSubmit={handleAddCustom}
            className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-6"
          >
            <input
              type="text"
              required
              placeholder="Food name"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              className="col-span-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm sm:col-span-2"
            />
            <input
              type="number"
              placeholder="Grams"
              value={customGrams}
              onChange={(e) => setCustomGrams(e.target.value)}
              className="font-mono-num rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            />
            <input
              type="number"
              required
              placeholder="Calories"
              value={customCalories}
              onChange={(e) => setCustomCalories(e.target.value)}
              className="font-mono-num rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            />
            <input
              type="number"
              step="0.1"
              placeholder="Protein (g)"
              value={customProtein}
              onChange={(e) => setCustomProtein(e.target.value)}
              className="font-mono-num rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            />
            <input
              type="number"
              step="0.1"
              placeholder="Carbs (g)"
              value={customCarbs}
              onChange={(e) => setCustomCarbs(e.target.value)}
              className="font-mono-num rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            />
            <input
              type="number"
              step="0.1"
              placeholder="Fat (g)"
              value={customFat}
              onChange={(e) => setCustomFat(e.target.value)}
              className="font-mono-num rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            />
            <input
              type="number"
              step="0.1"
              placeholder="Fiber (g)"
              value={customFiber}
              onChange={(e) => setCustomFiber(e.target.value)}
              className="font-mono-num rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="col-span-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 sm:col-span-4"
            >
              Log Custom Entry to {mealType}
            </button>
          </form>
        )}

        {/* Quick Log from Saved Recipes */}
        {recipes.length > 0 && (
          <div className="mt-4 border-t border-slate-100 pt-3">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <ChefHat className="h-3.5 w-3.5 text-amber-600" />
              Quick-Log 1 Serving from Your Saved Recipes:
            </div>
            <div className="flex flex-wrap gap-2">
              {recipes.slice(0, 6).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleAddRecipeServing(r)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
                >
                  <Plus className="h-3.5 w-3.5 text-amber-700" />
                  {r.name}
                  <span className="font-mono-num text-[11px] text-amber-700">
                    ({Math.round(r.totalCalories / Math.max(1, r.servings))} kcal)
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Logged Meals List */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {MEAL_SECTIONS.map((section) => {
          const items = dayLogs.filter((l) => l.mealType === section.id);
          const mealCal = items.reduce((s, i) => s + i.calories, 0);
          const mealPro = Math.round(items.reduce((s, i) => s + i.protein, 0) * 10) / 10;

          return (
            <div
              key={section.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span>{section.emoji}</span>
                  <h3 className="font-bold text-slate-900">{section.label}</h3>
                </div>
                <span className="font-mono-num text-xs font-bold text-slate-500">
                  {mealCal} kcal · {mealPro}g P
                </span>
              </div>

              {items.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 py-5 text-center text-xs text-slate-400">
                  Nothing logged for {section.label.toLowerCase()} yet
                </p>
              ) : (
                <div className="space-y-2">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-sm font-bold text-slate-900">
                            {item.name}
                          </span>
                          <span className="font-mono-num shrink-0 text-xs text-slate-500">
                            {item.quantityLabel}
                          </span>
                        </div>
                        <div className="font-mono-num mt-0.5 flex gap-2.5 text-[11px] font-semibold text-slate-500">
                          <span className="text-emerald-700">{item.calories} kcal</span>
                          <span className="text-blue-600">P {item.protein}g</span>
                          <span className="text-amber-600">C {item.carbs}g</span>
                          <span className="text-rose-600">F {item.fat}g</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteFood(item.id)}
                        className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

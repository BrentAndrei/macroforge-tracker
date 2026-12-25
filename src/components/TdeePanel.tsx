import React, { useMemo, useState, useEffect } from 'react';
import {
  Activity,
  Calculator,
  Check,
  Flame,
  Scale,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { ActivityLevel, Gender, GoalType, UserProfile } from '../types';
import {
  ACTIVITY_OPTIONS,
  calculateAllGoalPlans,
  type ComputedGoalTargets,
} from '../utils/tdee';

interface TdeePanelProps {
  profile: UserProfile | null;
  onSaveProfile: (data: Omit<UserProfile, 'ownerId' | 'updatedAt'>) => Promise<void>;
  saving: boolean;
}

export const TdeePanel: React.FC<TdeePanelProps> = ({
  profile,
  onSaveProfile,
  saving,
}) => {
  const [gender, setGender] = useState<Gender>(profile?.gender ?? 'male');
  const [age, setAge] = useState<string>(String(profile?.age ?? 25));
  const [heightCm, setHeightCm] = useState<string>(String(profile?.heightCm ?? 172));
  const [weightKg, setWeightKg] = useState<string>(String(profile?.weightKg ?? 72));
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    profile?.activityLevel ?? 'moderate'
  );
  const [bodyFatPct, setBodyFatPct] = useState<string>(
    profile?.bodyFatPct ? String(profile.bodyFatPct) : ''
  );
  const [selectedGoal, setSelectedGoal] = useState<GoalType>(
    profile?.goal ?? 'maintain'
  );

  useEffect(() => {
    if (profile) {
      setGender(profile.gender);
      setAge(String(profile.age));
      setHeightCm(String(profile.heightCm));
      setWeightKg(String(profile.weightKg));
      setActivityLevel(profile.activityLevel);
      setBodyFatPct(profile.bodyFatPct ? String(profile.bodyFatPct) : '');
      setSelectedGoal(profile.goal);
    }
  }, [profile]);

  const parsedAge = Math.max(13, Math.min(120, Number(age) || 25));
  const parsedHeight = Math.max(100, Math.min(250, Number(heightCm) || 172));
  const parsedWeight = Math.max(25, Math.min(300, Number(weightKg) || 72));
  const parsedBf =
    bodyFatPct.trim() !== '' && !Number.isNaN(Number(bodyFatPct))
      ? Math.max(3, Math.min(65, Number(bodyFatPct)))
      : undefined;

  const plans = useMemo(
    () =>
      calculateAllGoalPlans({
        gender,
        age: parsedAge,
        heightCm: parsedHeight,
        weightKg: parsedWeight,
        activityLevel,
        bodyFatPct: parsedBf,
      }),
    [gender, parsedAge, parsedHeight, parsedWeight, activityLevel, parsedBf]
  );

  const activePlan: ComputedGoalTargets =
    plans.find((p) => p.plan.id === selectedGoal) || plans[2];

  const handleSave = async () => {
    await onSaveProfile({
      gender,
      age: parsedAge,
      heightCm: parsedHeight,
      weightKg: parsedWeight,
      activityLevel,
      ...(parsedBf !== undefined ? { bodyFatPct: parsedBf } : {}),
      goal: selectedGoal,
      bmr: activePlan.bmr,
      tdee: activePlan.tdee,
      targetCalories: activePlan.targetCalories,
      targetProtein: activePlan.targetProtein,
      targetCarbs: activePlan.targetCarbs,
      targetFat: activePlan.targetFat,
      targetFiber: activePlan.targetFiber,
      targetWaterMl: activePlan.targetWaterMl,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Energy Expenditure & Goal Engine
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            TDEE Calculator & Macro Targets
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Answer a few body & activity questions to calculate your maintenance calories and pick whether you want to cut, maintain, or bulk.
          </p>
        </div>
        {profile && (
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
            <Check className="h-3.5 w-3.5" />
            Active Target: {profile.targetCalories} kcal ({profile.goal.replace('_', ' ')})
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Questionnaire */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">1. Your Body Stats</h2>
              <p className="text-xs text-slate-500">
                Uses Mifflin-St Jeor (or Katch-McArdle if body fat % is set)
              </p>
            </div>
          </div>

          {/* Gender */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Biological Sex
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {(['male', 'female'] as Gender[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`rounded-xl border px-4 py-2.5 text-sm font-semibold capitalize transition ${
                    gender === g
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Numeric stats */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Age (years)
              </label>
              <input
                type="number"
                min={13}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="font-mono-num w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min={25}
                max={300}
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="font-mono-num w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Height (cm)
              </label>
              <input
                type="number"
                min={100}
                max={250}
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="font-mono-num w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Body Fat % <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                type="number"
                step="0.5"
                min={3}
                max={65}
                placeholder="e.g. 16"
                value={bodyFatPct}
                onChange={(e) => setBodyFatPct(e.target.value)}
                className="font-mono-num w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          {/* Activity Level */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Activity className="h-3.5 w-3.5 text-emerald-600" />
              2. Weekly Activity Level
            </div>
            <div className="space-y-2">
              {ACTIVITY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setActivityLevel(opt.id)}
                  className={`flex w-full items-start justify-between rounded-xl border p-3 text-left transition ${
                    activityLevel === opt.id
                      ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900">{opt.label}</div>
                    <div className="text-xs text-slate-500">{opt.description}</div>
                  </div>
                  <span className="font-mono-num ml-2 shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                    ×{opt.multiplier}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Results & Goal Selection */}
        <div className="space-y-5 lg:col-span-7">
          {/* BMR & TDEE Hero Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Basal Metabolic Rate (BMR)
                </span>
                <Flame className="h-4 w-4 text-amber-500" />
              </div>
              <div className="font-mono-num mt-2 text-3xl font-extrabold text-slate-900">
                {activePlan.bmr.toLocaleString()}{' '}
                <span className="text-sm font-semibold text-slate-400">kcal/day</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Calories burned at complete rest
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50/60 p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  Maintenance TDEE
                </span>
                <Scale className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="font-mono-num mt-2 text-3xl font-extrabold text-emerald-950">
                {activePlan.tdee.toLocaleString()}{' '}
                <span className="text-sm font-semibold text-emerald-700">kcal/day</span>
              </div>
              <p className="mt-1 text-xs text-emerald-800/80">
                Estimated total daily burn at your activity level
              </p>
            </div>
          </div>

          {/* Goal Picker */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">
                  3. Choose Your Goal (Cut, Maintain, or Bulk)
                </h2>
                <p className="text-xs text-slate-500">
                  Suggested calorie & protein targets tailored to your body weight ({parsedWeight} kg)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {plans.map((item) => {
                const isSelected = item.plan.id === selectedGoal;
                const isCut = item.plan.calorieDelta < 0;
                const isBulk = item.plan.calorieDelta > 0;
                return (
                  <button
                    key={item.plan.id}
                    type="button"
                    onClick={() => setSelectedGoal(item.plan.id)}
                    className={`relative rounded-xl border p-4 text-left transition ${
                      isSelected
                        ? 'border-slate-900 bg-slate-900 text-white shadow-md'
                        : 'border-slate-200 bg-slate-50/60 text-slate-900 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-bold">
                        {isCut && (
                          <TrendingDown
                            className={`h-4 w-4 ${isSelected ? 'text-rose-400' : 'text-rose-500'}`}
                          />
                        )}
                        {!isCut && !isBulk && (
                          <Sparkles
                            className={`h-4 w-4 ${isSelected ? 'text-emerald-400' : 'text-emerald-600'}`}
                          />
                        )}
                        {isBulk && (
                          <TrendingUp
                            className={`h-4 w-4 ${isSelected ? 'text-sky-400' : 'text-blue-600'}`}
                          />
                        )}
                        <span>{item.plan.label}</span>
                      </div>
                      <span
                        className={`font-mono-num rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          isSelected
                            ? 'bg-white/15 text-white'
                            : 'bg-white text-slate-600 border border-slate-200'
                        }`}
                      >
                        {item.plan.weeklyKgChange}
                      </span>
                    </div>

                    <div className="font-mono-num mt-2 text-2xl font-extrabold">
                      {item.targetCalories.toLocaleString()}{' '}
                      <span
                        className={`text-xs font-medium ${
                          isSelected ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        kcal/day (
                        {item.plan.calorieDelta === 0
                          ? '±0'
                          : item.plan.calorieDelta > 0
                          ? `+${item.plan.calorieDelta}`
                          : item.plan.calorieDelta}
                        )
                      </span>
                    </div>

                    <p
                      className={`mt-1 text-xs ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {item.plan.tagline}
                    </p>

                    <div
                      className={`font-mono-num mt-3 flex items-center gap-3 text-[11px] font-semibold ${
                        isSelected ? 'text-slate-200' : 'text-slate-600'
                      }`}
                    >
                      <span>P {item.targetProtein}g</span>
                      <span>C {item.targetCarbs}g</span>
                      <span>F {item.targetFat}g</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Target Summary Bar */}
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold text-slate-900">
                  Daily Targets for {activePlan.plan.label}
                </div>
                <span className="text-xs font-medium text-slate-500">
                  Water goal: {(activePlan.targetWaterMl / 1000).toFixed(1)} L / day
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <div className="rounded-lg bg-white p-2.5 text-center shadow-2xs">
                  <div className="text-[11px] font-semibold text-slate-500">Calories</div>
                  <div className="font-mono-num text-lg font-extrabold text-emerald-600">
                    {activePlan.targetCalories}
                  </div>
                </div>
                <div className="rounded-lg bg-white p-2.5 text-center shadow-2xs">
                  <div className="text-[11px] font-semibold text-slate-500">Protein</div>
                  <div className="font-mono-num text-lg font-extrabold text-blue-600">
                    {activePlan.targetProtein}g
                  </div>
                </div>
                <div className="rounded-lg bg-white p-2.5 text-center shadow-2xs">
                  <div className="text-[11px] font-semibold text-slate-500">Carbs</div>
                  <div className="font-mono-num text-lg font-extrabold text-amber-600">
                    {activePlan.targetCarbs}g
                  </div>
                </div>
                <div className="rounded-lg bg-white p-2.5 text-center shadow-2xs">
                  <div className="text-[11px] font-semibold text-slate-500">Fat</div>
                  <div className="font-mono-num text-lg font-extrabold text-rose-600">
                    {activePlan.targetFat}g
                  </div>
                </div>
                <div className="col-span-2 rounded-lg bg-white p-2.5 text-center shadow-2xs sm:col-span-1">
                  <div className="text-[11px] font-semibold text-slate-500">Fiber</div>
                  <div className="font-mono-num text-lg font-extrabold text-teal-600">
                    {activePlan.targetFiber}g
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
              >
                <Check className="h-4 w-4" />
                {saving ? 'Saving Targets...' : `Save & Apply ${activePlan.plan.label} Targets`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

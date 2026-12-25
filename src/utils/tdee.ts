import type { ActivityLevel, Gender, GoalType } from '../types';

export interface ActivityOption {
  id: ActivityLevel;
  label: string;
  multiplier: number;
  description: string;
}

export const ACTIVITY_OPTIONS: ActivityOption[] = [
  {
    id: 'sedentary',
    label: 'Sedentary',
    multiplier: 1.2,
    description: 'Desk job, little to no structured exercise (<4k steps/day)',
  },
  {
    id: 'light',
    label: 'Lightly Active',
    multiplier: 1.375,
    description: 'Light workouts 1–3 days/week or 5k–7k steps/day',
  },
  {
    id: 'moderate',
    label: 'Moderately Active',
    multiplier: 1.55,
    description: 'Lifting or cardio 3–5 days/week (most gym-goers)',
  },
  {
    id: 'active',
    label: 'Very Active',
    multiplier: 1.725,
    description: 'Hard training 6–7 days/week or physical job',
  },
  {
    id: 'athlete',
    label: 'Athlete / 2x Daily',
    multiplier: 1.9,
    description: 'Intense daily training + physically demanding routine',
  },
];

export interface GoalPlan {
  id: GoalType;
  label: string;
  shortLabel: string;
  tagline: string;
  calorieDelta: number;
  weeklyKgChange: string;
  proteinPerKg: number;
  fatSharePct: number;
  accent: string;
}

export const GOAL_PLANS: GoalPlan[] = [
  {
    id: 'cut_aggressive',
    label: 'Aggressive Cut',
    shortLabel: 'Fast Cut',
    tagline: 'Faster fat loss with high protein to protect lean muscle',
    calorieDelta: -500,
    weeklyKgChange: '-0.45 kg / wk',
    proteinPerKg: 2.2,
    fatSharePct: 0.25,
    accent: 'rose',
  },
  {
    id: 'cut',
    label: 'Lean Cut',
    shortLabel: 'Cut',
    tagline: 'Sustainable fat loss while keeping gym strength strong',
    calorieDelta: -300,
    weeklyKgChange: '-0.27 kg / wk',
    proteinPerKg: 2.1,
    fatSharePct: 0.25,
    accent: 'amber',
  },
  {
    id: 'maintain',
    label: 'Maintain & Recomp',
    shortLabel: 'Maintain',
    tagline: 'Hold body weight steady while building strength & recomposition',
    calorieDelta: 0,
    weeklyKgChange: '0.0 kg / wk',
    proteinPerKg: 1.9,
    fatSharePct: 0.27,
    accent: 'emerald',
  },
  {
    id: 'bulk',
    label: 'Lean Bulk',
    shortLabel: 'Lean Bulk',
    tagline: 'Controlled surplus to build muscle with minimal fat gain',
    calorieDelta: 250,
    weeklyKgChange: '+0.23 kg / wk',
    proteinPerKg: 1.9,
    fatSharePct: 0.25,
    accent: 'blue',
  },
  {
    id: 'bulk_classic',
    label: 'Classic Bulk',
    shortLabel: 'Bulk',
    tagline: 'Strong surplus for maximum strength & size progression',
    calorieDelta: 450,
    weeklyKgChange: '+0.41 kg / wk',
    proteinPerKg: 1.8,
    fatSharePct: 0.25,
    accent: 'violet',
  },
];

export interface TdeeCalculationInput {
  gender: Gender;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  bodyFatPct?: number;
}

export interface ComputedGoalTargets {
  plan: GoalPlan;
  bmr: number;
  tdee: number;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
  targetFiber: number;
  targetWaterMl: number;
}

export function calculateBmr(input: TdeeCalculationInput): number {
  if (
    typeof input.bodyFatPct === 'number' &&
    input.bodyFatPct >= 4 &&
    input.bodyFatPct <= 60
  ) {
    // Katch-McArdle formula when body fat % is known
    const leanBodyMass = input.weightKg * (1 - input.bodyFatPct / 100);
    return Math.round(370 + 21.6 * leanBodyMass);
  }
  // Mifflin-St Jeor equation
  const base = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age;
  return Math.round(input.gender === 'male' ? base + 5 : base - 161);
}

export function calculateAllGoalPlans(
  input: TdeeCalculationInput
): ComputedGoalTargets[] {
  const bmr = calculateBmr(input);
  const activity =
    ACTIVITY_OPTIONS.find((a) => a.id === input.activityLevel) || ACTIVITY_OPTIONS[2];
  const tdee = Math.round(bmr * activity.multiplier);

  // Baseline daily hydration recommendation (~35 ml per kg + extra for active training)
  const waterBase = Math.round((input.weightKg * 35 + (activity.multiplier > 1.4 ? 400 : 0)) / 100) * 100;
  const targetWaterMl = Math.max(2000, Math.min(5000, waterBase));

  return GOAL_PLANS.map((plan) => {
    const minFloor = input.gender === 'male' ? 1400 : 1200;
    const targetCalories = Math.max(minFloor, Math.round(tdee + plan.calorieDelta));

    const targetProtein = Math.round(
      Math.min(targetCalories * 0.4 / 4, input.weightKg * plan.proteinPerKg)
    );
    const targetFat = Math.round((targetCalories * plan.fatSharePct) / 9);
    const remainingCals = Math.max(
      0,
      targetCalories - targetProtein * 4 - targetFat * 9
    );
    const targetCarbs = Math.round(remainingCals / 4);
    const targetFiber = Math.max(22, Math.round((targetCalories / 1000) * 14));

    return {
      plan,
      bmr,
      tdee,
      targetCalories,
      targetProtein,
      targetCarbs,
      targetFat,
      targetFiber,
      targetWaterMl,
    };
  });
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function estimateOneRepMax(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return weightKg;
  // Epley formula
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

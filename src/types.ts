export type Gender = 'male' | 'female';

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'athlete';

export type GoalType =
  | 'cut_aggressive'
  | 'cut'
  | 'maintain'
  | 'bulk'
  | 'bulk_classic';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type FoodSource = 'database' | 'recipe' | 'gemini' | 'custom';

export interface UserProfile {
  ownerId: string;
  gender: Gender;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  bodyFatPct?: number;
  goal: GoalType;
  bmr: number;
  tdee: number;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
  targetFiber: number;
  targetWaterMl: number;
  updatedAt: string;
}

export interface FoodLog {
  id: string;
  ownerId: string;
  date: string; // YYYY-MM-DD
  mealType: MealType;
  name: string;
  grams: number;
  quantityLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  source: FoodSource;
  recipeId?: string;
  createdAt: string;
}

export interface RecipeIngredient {
  name: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface Recipe {
  id: string;
  ownerId: string;
  name: string;
  cookingMethod: string;
  spiceBlend: string;
  servings: number;
  notes: string;
  ingredients: RecipeIngredient[];
  cookingOilCalories: number;
  cookingOilFat: number;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  totalFiber: number;
  totalGrams: number;
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutSet {
  weightKg: number;
  reps: number;
  rpe?: number;
}

export interface WorkoutExerciseLog {
  exerciseId: string;
  name: string;
  muscleGroup: string;
  sets: WorkoutSet[];
}

export interface WorkoutSession {
  id: string;
  ownerId: string;
  date: string; // YYYY-MM-DD
  title: string;
  split: string;
  durationMinutes: number;
  notes: string;
  exercises: WorkoutExerciseLog[];
  totalVolumeKg: number;
  createdAt: string;
}

export interface DailyCheckin {
  id: string;
  ownerId: string;
  date: string; // YYYY-MM-DD
  waterMl: number;
  weightKg?: number;
  notes: string;
  updatedAt: string;
}

export interface NutritionEstimate {
  name: string;
  grams: number;
  quantityLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  source: FoodSource;
  notes?: string;
}

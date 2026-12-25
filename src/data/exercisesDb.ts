export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Legs'
  | 'Shoulders'
  | 'Arms'
  | 'Core'
  | 'Cardio';

export interface ExerciseCatalogItem {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: 'Barbell' | 'Dumbbell' | 'Machine' | 'Cable' | 'Bodyweight';
  defaultReps: number;
  defaultSets: number;
  tip: string;
}

export const EXERCISE_CATALOG: ExerciseCatalogItem[] = [
  // Chest
  {
    id: 'barbell-bench-press',
    name: 'Barbell Bench Press',
    muscleGroup: 'Chest',
    equipment: 'Barbell',
    defaultReps: 8,
    defaultSets: 4,
    tip: 'Retract shoulder blades, lower to mid-chest with control.',
  },
  {
    id: 'incline-dumbbell-press',
    name: 'Incline Dumbbell Press',
    muscleGroup: 'Chest',
    equipment: 'Dumbbell',
    defaultReps: 10,
    defaultSets: 3,
    tip: 'Set bench to 30° incline for upper chest focus.',
  },
  {
    id: 'dumbbell-bench-press',
    name: 'Flat Dumbbell Press',
    muscleGroup: 'Chest',
    equipment: 'Dumbbell',
    defaultReps: 10,
    defaultSets: 3,
    tip: 'Full stretch at bottom, press cleanly without clanging weights.',
  },
  {
    id: 'cable-chest-fly',
    name: 'Cable Chest Fly',
    muscleGroup: 'Chest',
    equipment: 'Cable',
    defaultReps: 12,
    defaultSets: 3,
    tip: 'Keep a slight bend in elbows and squeeze at center.',
  },
  {
    id: 'chest-dip',
    name: 'Weighted / Bodyweight Dips',
    muscleGroup: 'Chest',
    equipment: 'Bodyweight',
    defaultReps: 10,
    defaultSets: 3,
    tip: 'Lean slightly forward to bias lower chest.',
  },
  {
    id: 'push-ups',
    name: 'Push-Ups',
    muscleGroup: 'Chest',
    equipment: 'Bodyweight',
    defaultReps: 15,
    defaultSets: 3,
    tip: 'Brace core and keep elbows ~45° from torso.',
  },

  // Back
  {
    id: 'pull-ups',
    name: 'Pull-Ups / Weighted Pull-Ups',
    muscleGroup: 'Back',
    equipment: 'Bodyweight',
    defaultReps: 8,
    defaultSets: 4,
    tip: 'Drive elbows down toward hips; full dead-hang stretch.',
  },
  {
    id: 'lat-pulldown',
    name: 'Lat Pulldown',
    muscleGroup: 'Back',
    equipment: 'Cable',
    defaultReps: 10,
    defaultSets: 3,
    tip: 'Pull bar to upper chest without swinging torso.',
  },
  {
    id: 'barbell-row',
    name: 'Barbell Bent-Over Row',
    muscleGroup: 'Back',
    equipment: 'Barbell',
    defaultReps: 8,
    defaultSets: 4,
    tip: 'Hinge at 45°, row bar to lower ribs.',
  },
  {
    id: 'seated-cable-row',
    name: 'Seated Cable Row',
    muscleGroup: 'Back',
    equipment: 'Cable',
    defaultReps: 12,
    defaultSets: 3,
    tip: 'Pause 1 second at full contraction on your mid-back.',
  },
  {
    id: 'single-arm-db-row',
    name: 'Single-Arm Dumbbell Row',
    muscleGroup: 'Back',
    equipment: 'Dumbbell',
    defaultReps: 10,
    defaultSets: 3,
    tip: 'Row dumbbell toward your hip to engage lats.',
  },
  {
    id: 'deadlift',
    name: 'Conventional Deadlift',
    muscleGroup: 'Back',
    equipment: 'Barbell',
    defaultReps: 5,
    defaultSets: 3,
    tip: 'Keep bar over mid-foot, brace lats and push the floor away.',
  },

  // Legs
  {
    id: 'barbell-squat',
    name: 'Barbell Back Squat',
    muscleGroup: 'Legs',
    equipment: 'Barbell',
    defaultReps: 6,
    defaultSets: 4,
    tip: 'Brace core, hit parallel depth, drive knees out.',
  },
  {
    id: 'romanian-deadlift',
    name: 'Romanian Deadlift (RDL)',
    muscleGroup: 'Legs',
    equipment: 'Barbell',
    defaultReps: 8,
    defaultSets: 3,
    tip: 'Push hips back with soft knees until deep hamstring stretch.',
  },
  {
    id: 'leg-press',
    name: 'Leg Press',
    muscleGroup: 'Legs',
    equipment: 'Machine',
    defaultReps: 12,
    defaultSets: 4,
    tip: 'Control descent without lifting lower back off the pad.',
  },
  {
    id: 'bulgarian-split-squat',
    name: 'Bulgarian Split Squat',
    muscleGroup: 'Legs',
    equipment: 'Dumbbell',
    defaultReps: 10,
    defaultSets: 3,
    tip: 'Drop back knee straight down; drive through front mid-foot.',
  },
  {
    id: 'leg-extension',
    name: 'Leg Extension',
    muscleGroup: 'Legs',
    equipment: 'Machine',
    defaultReps: 12,
    defaultSets: 3,
    tip: 'Squeeze quads at the top for 1 second.',
  },
  {
    id: 'hamstring-curl',
    name: 'Lying / Seated Leg Curl',
    muscleGroup: 'Legs',
    equipment: 'Machine',
    defaultReps: 12,
    defaultSets: 3,
    tip: 'Keep hips pinned down and control the eccentric.',
  },
  {
    id: 'standing-calf-raise',
    name: 'Standing Calf Raise',
    muscleGroup: 'Legs',
    equipment: 'Machine',
    defaultReps: 15,
    defaultSets: 4,
    tip: 'Full pause at the bottom stretch, explode up onto toes.',
  },

  // Shoulders
  {
    id: 'overhead-press',
    name: 'Barbell Overhead Press',
    muscleGroup: 'Shoulders',
    equipment: 'Barbell',
    defaultReps: 8,
    defaultSets: 4,
    tip: 'Squeeze glutes & core; press straight overhead.',
  },
  {
    id: 'db-shoulder-press',
    name: 'Seated Dumbbell Shoulder Press',
    muscleGroup: 'Shoulders',
    equipment: 'Dumbbell',
    defaultReps: 10,
    defaultSets: 3,
    tip: 'Keep elbows slightly angled forward (~30°).',
  },
  {
    id: 'lateral-raise',
    name: 'Dumbbell Lateral Raise',
    muscleGroup: 'Shoulders',
    equipment: 'Dumbbell',
    defaultReps: 15,
    defaultSets: 4,
    tip: 'Raise out to sides until shoulder height, slow negative.',
  },
  {
    id: 'face-pull',
    name: 'Cable Face Pull',
    muscleGroup: 'Shoulders',
    equipment: 'Cable',
    defaultReps: 15,
    defaultSets: 3,
    tip: 'Pull rope toward forehead and externally rotate wrists.',
  },

  // Arms
  {
    id: 'barbell-bicep-curl',
    name: 'Barbell / EZ-Bar Bicep Curl',
    muscleGroup: 'Arms',
    equipment: 'Barbell',
    defaultReps: 10,
    defaultSets: 3,
    tip: 'Keep elbows pinned to sides; avoid swinging.',
  },
  {
    id: 'hammer-curl',
    name: 'Dumbbell Hammer Curl',
    muscleGroup: 'Arms',
    equipment: 'Dumbbell',
    defaultReps: 12,
    defaultSets: 3,
    tip: 'Neutral grip targets brachialis and forearms.',
  },
  {
    id: 'tricep-rope-pushdown',
    name: 'Tricep Rope Pushdown',
    muscleGroup: 'Arms',
    equipment: 'Cable',
    defaultReps: 12,
    defaultSets: 3,
    tip: 'Spread rope apart at lockout for full tricep contraction.',
  },
  {
    id: 'overhead-tricep-ext',
    name: 'Overhead Tricep Extension',
    muscleGroup: 'Arms',
    equipment: 'Cable',
    defaultReps: 12,
    defaultSets: 3,
    tip: 'Deep stretch on the long head of the tricep.',
  },

  // Core
  {
    id: 'hanging-leg-raise',
    name: 'Hanging Leg Raise',
    muscleGroup: 'Core',
    equipment: 'Bodyweight',
    defaultReps: 12,
    defaultSets: 3,
    tip: 'Curl pelvis up rather than just swinging legs.',
  },
  {
    id: 'cable-crunch',
    name: 'Kneeling Cable Crunch',
    muscleGroup: 'Core',
    equipment: 'Cable',
    defaultReps: 15,
    defaultSets: 3,
    tip: 'Round spine downward while keeping hips stationary.',
  },
  {
    id: 'plank-weighted',
    name: 'Weighted Plank (seconds as reps)',
    muscleGroup: 'Core',
    equipment: 'Bodyweight',
    defaultReps: 60,
    defaultSets: 3,
    tip: 'Posterior pelvic tilt, squeeze glutes & abs.',
  },

  // Cardio
  {
    id: 'incline-treadmill-walk',
    name: 'Incline Treadmill Walk (mins as reps)',
    muscleGroup: 'Cardio',
    equipment: 'Machine',
    defaultReps: 20,
    defaultSets: 1,
    tip: 'Great low-fatigue Zone 2 fat burn (e.g. 12% incline, 4.5 km/h).',
  },
];

export interface WorkoutTemplate {
  id: string;
  title: string;
  split: string;
  description: string;
  exerciseIds: string[];
}

export const WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'push',
    title: 'Push Day (Chest, Shoulders, Triceps)',
    split: 'Push',
    description: 'Pressing strength + lateral delts + tricep isolation',
    exerciseIds: [
      'barbell-bench-press',
      'incline-dumbbell-press',
      'db-shoulder-press',
      'lateral-raise',
      'tricep-rope-pushdown',
    ],
  },
  {
    id: 'pull',
    title: 'Pull Day (Back, Rear Delts, Biceps)',
    split: 'Pull',
    description: 'Vertical & horizontal pulling + biceps',
    exerciseIds: [
      'pull-ups',
      'barbell-row',
      'seated-cable-row',
      'face-pull',
      'barbell-bicep-curl',
      'hammer-curl',
    ],
  },
  {
    id: 'legs',
    title: 'Leg Day (Quads, Hamstrings, Calves)',
    split: 'Legs',
    description: 'Heavy squats, posterior chain, and calves',
    exerciseIds: [
      'barbell-squat',
      'romanian-deadlift',
      'leg-press',
      'hamstring-curl',
      'standing-calf-raise',
    ],
  },
  {
    id: 'upper',
    title: 'Upper Body Hypertrophy',
    split: 'Upper',
    description: 'Balanced chest, back, shoulders & arms session',
    exerciseIds: [
      'incline-dumbbell-press',
      'lat-pulldown',
      'single-arm-db-row',
      'lateral-raise',
      'tricep-rope-pushdown',
      'hammer-curl',
    ],
  },
  {
    id: 'full-body',
    title: 'Full Body Strength',
    split: 'Full Body',
    description: 'Big compound lifts hitting every major muscle group',
    exerciseIds: [
      'barbell-squat',
      'barbell-bench-press',
      'barbell-row',
      'overhead-press',
      'romanian-deadlift',
    ],
  },
];

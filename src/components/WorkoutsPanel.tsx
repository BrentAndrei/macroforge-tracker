import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Dumbbell,
  Flame,
  History,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Trophy,
} from 'lucide-react';
import type { WorkoutExerciseLog, WorkoutSession, WorkoutSet } from '../types';
import {
  EXERCISE_CATALOG,
  WORKOUT_TEMPLATES,
  type MuscleGroup,
} from '../data/exercisesDb';
import { estimateOneRepMax } from '../utils/tdee';

interface WorkoutsPanelProps {
  selectedDate: string;
  workouts: WorkoutSession[];
  onSaveWorkout: (
    session: Omit<WorkoutSession, 'id' | 'ownerId' | 'createdAt'>
  ) => Promise<void>;
  onDeleteWorkout: (id: string) => Promise<void>;
}

const MUSCLE_GROUPS: ('All' | MuscleGroup)[] = [
  'All',
  'Chest',
  'Back',
  'Legs',
  'Shoulders',
  'Arms',
  'Core',
  'Cardio',
];

interface PreviousExerciseStats {
  lastDate: string;
  lastSets: WorkoutSet[];
  bestLastSet: WorkoutSet;
  allTimeMaxKg: number;
  allTimeEst1Rm: number;
  nextTargetText: string;
}

export const WorkoutsPanel: React.FC<WorkoutsPanelProps> = ({
  selectedDate,
  workouts,
  onSaveWorkout,
  onDeleteWorkout,
}) => {
  const [title, setTitle] = useState('Push Day');
  const [split, setSplit] = useState('Push');
  const [durationMinutes, setDurationMinutes] = useState('55');
  const [notes, setNotes] = useState('');
  const [activeExercises, setActiveExercises] = useState<WorkoutExerciseLog[]>([]);
  const [saving, setSaving] = useState(false);

  // Exercise picker
  const [muscleFilter, setMuscleFilter] = useState<'All' | MuscleGroup>('All');
  const [searchEx, setSearchEx] = useState('');
  const [customExName, setCustomExName] = useState('');

  // Built-in Rest Timer
  const [restSeconds, setRestSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning || restSeconds <= 0) return;
    const id = window.setInterval(() => {
      setRestSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, restSeconds]);

  const startRestTimer = (secs: number) => {
    setRestSeconds(secs);
    setTimerRunning(true);
  };

  // Build progressive overload lookup map from all historical sessions
  const historyByExercise = useMemo(() => {
    const map = new Map<string, PreviousExerciseStats>();
    // Sort newest first
    const sorted = [...workouts].sort((a, b) =>
      b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
    );

    for (const session of sorted) {
      for (const ex of session.exercises) {
        if (!ex.sets || ex.sets.length === 0) continue;
        const key = ex.exerciseId || ex.name.toLowerCase();

        const maxSetInSession = ex.sets.reduce(
          (best, s) =>
            s.weightKg > best.weightKg ||
            (s.weightKg === best.weightKg && s.reps > best.reps)
              ? s
              : best,
          ex.sets[0]
        );
        const sessionBest1Rm = Math.max(
          ...ex.sets.map((s) => estimateOneRepMax(s.weightKg, s.reps))
        );

        const existing = map.get(key);
        if (!existing) {
          const suggestedKg =
            maxSetInSession.weightKg > 0
              ? maxSetInSession.weightKg + 2.5
              : 0;
          const nextTargetText =
            maxSetInSession.weightKg > 0
              ? `Try ${suggestedKg} kg × ${maxSetInSession.reps} or ${maxSetInSession.weightKg} kg × ${
                  maxSetInSession.reps + 1
                }`
              : `Aim for ${maxSetInSession.reps + 1} reps`;

          map.set(key, {
            lastDate: session.date,
            lastSets: ex.sets,
            bestLastSet: maxSetInSession,
            allTimeMaxKg: maxSetInSession.weightKg,
            allTimeEst1Rm: sessionBest1Rm,
            nextTargetText,
          });
        } else {
          existing.allTimeMaxKg = Math.max(
            existing.allTimeMaxKg,
            maxSetInSession.weightKg
          );
          existing.allTimeEst1Rm = Math.max(
            existing.allTimeEst1Rm,
            sessionBest1Rm
          );
        }
      }
    }
    return map;
  }, [workouts]);

  const addExerciseToSession = (
    exerciseId: string,
    name: string,
    muscleGroup: string,
    defaultSets = 3,
    defaultReps = 10
  ) => {
    if (activeExercises.some((e) => e.exerciseId === exerciseId)) return;
    const prev = historyByExercise.get(exerciseId);

    // Pre-fill sets using last session's weights if available so user knows exactly what kg they used!
    const initialSets: WorkoutSet[] = prev
      ? prev.lastSets.map((s) => ({ weightKg: s.weightKg, reps: s.reps }))
      : Array.from({ length: defaultSets }, () => ({
          weightKg: 20,
          reps: defaultReps,
        }));

    setActiveExercises((curr) => [
      ...curr,
      { exerciseId, name, muscleGroup, sets: initialSets },
    ]);
  };

  const applyTemplate = (templateId: string) => {
    const tpl = WORKOUT_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setTitle(tpl.title);
    setSplit(tpl.split);
    const list: WorkoutExerciseLog[] = [];
    for (const exId of tpl.exerciseIds) {
      const meta = EXERCISE_CATALOG.find((e) => e.id === exId);
      if (!meta) continue;
      const prev = historyByExercise.get(meta.id);
      const sets: WorkoutSet[] = prev
        ? prev.lastSets.map((s) => ({ weightKg: s.weightKg, reps: s.reps }))
        : Array.from({ length: meta.defaultSets }, () => ({
            weightKg: meta.equipment === 'Bodyweight' ? 0 : 20,
            reps: meta.defaultReps,
          }));
      list.push({
        exerciseId: meta.id,
        name: meta.name,
        muscleGroup: meta.muscleGroup,
        sets,
      });
    }
    setActiveExercises(list);
  };

  const repeatPastWorkout = (session: WorkoutSession) => {
    setTitle(session.title);
    setSplit(session.split);
    setActiveExercises(
      session.exercises.map((ex) => ({
        exerciseId: ex.exerciseId,
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        sets: ex.sets.map((s) => ({ weightKg: s.weightKg, reps: s.reps })),
      }))
    );
  };

  const updateSetField = (
    exIdx: number,
    setIdx: number,
    field: 'weightKg' | 'reps',
    value: number
  ) => {
    setActiveExercises((curr) =>
      curr.map((ex, i) => {
        if (i !== exIdx) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s, si) =>
            si === setIdx ? { ...s, [field]: Math.max(0, value) } : s
          ),
        };
      })
    );
  };

  const addSetRow = (exIdx: number) => {
    setActiveExercises((curr) =>
      curr.map((ex, i) => {
        if (i !== exIdx) return ex;
        const last = ex.sets[ex.sets.length - 1] || { weightKg: 20, reps: 10 };
        return {
          ...ex,
          sets: [...ex.sets, { weightKg: last.weightKg, reps: last.reps }],
        };
      })
    );
  };

  const removeSetRow = (exIdx: number, setIdx: number) => {
    setActiveExercises((curr) =>
      curr.map((ex, i) => {
        if (i !== exIdx) return ex;
        return { ...ex, sets: ex.sets.filter((_, si) => si !== setIdx) };
      })
    );
  };

  const totalVolumeKg = useMemo(() => {
    return Math.round(
      activeExercises.reduce(
        (sum, ex) =>
          sum + ex.sets.reduce((s, set) => s + set.weightKg * set.reps, 0),
        0
      )
    );
  }, [activeExercises]);

  const filteredCatalog = useMemo(() => {
    const q = searchEx.trim().toLowerCase();
    return EXERCISE_CATALOG.filter((ex) => {
      if (muscleFilter !== 'All' && ex.muscleGroup !== muscleFilter) return false;
      if (q && !ex.name.toLowerCase().includes(q) && !ex.equipment.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [muscleFilter, searchEx]);

  const handleSave = async () => {
    if (activeExercises.length === 0) return;
    setSaving(true);
    try {
      await onSaveWorkout({
        date: selectedDate,
        title: title.trim().slice(0, 120) || 'Workout Session',
        split: split.slice(0, 40) || 'Custom',
        durationMinutes: Math.max(1, Math.min(600, Number(durationMinutes) || 45)),
        notes: notes.trim().slice(0, 600),
        exercises: activeExercises.filter((ex) => ex.sets.length > 0),
        totalVolumeKg,
      });
      setActiveExercises([]);
      setNotes('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Built-in Rest Timer */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
            Progressive Overload & Weight Memory
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Workout Tracker (kg)
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pick a split or individual lifts, log your kg & reps, and automatically see what you lifted last session so you progress every week.
          </p>
        </div>

        {/* Rest Timer Pill */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-2xs">
          <Clock className="h-4 w-4 text-violet-600" />
          <span className="font-mono-num min-w-[46px] text-sm font-extrabold text-slate-900">
            {Math.floor(restSeconds / 60)}:{String(restSeconds % 60).padStart(2, '0')}
          </span>
          {[60, 90, 120].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => startRestTimer(s)}
              className="rounded-lg bg-violet-50 px-2 py-1 text-[11px] font-bold text-violet-800 hover:bg-violet-100"
            >
              {s}s
            </button>
          ))}
          {restSeconds > 0 && (
            <button
              type="button"
              onClick={() => {
                setRestSeconds(0);
                setTimerRunning(false);
              }}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Reset timer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Quick Split Templates */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {WORKOUT_TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            onClick={() => applyTemplate(tpl.id)}
            className="rounded-2xl border border-slate-200 bg-white p-3.5 text-left transition hover:border-violet-400 hover:bg-violet-50/40"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-violet-800">
                {tpl.split}
              </span>
              <Play className="h-3.5 w-3.5 text-violet-500" />
            </div>
            <div className="mt-2 text-sm font-bold text-slate-900">
              {tpl.title.split(' (')[0]}
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">{tpl.description}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Active Workout Logger */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div className="sm:col-span-3">
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Workout Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Push Day — Heavy Bench"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Duration (min)
                </label>
                <input
                  type="number"
                  min={1}
                  max={600}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="font-mono-num w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {activeExercises.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 py-10 text-center">
                <Dumbbell className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm font-bold text-slate-700">
                  Choose a workout split above or pick exercises on the right
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Your previous session&apos;s kg and reps automatically pre-fill when you select an exercise.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeExercises.map((ex, exIdx) => {
                  const prev = historyByExercise.get(ex.exerciseId);
                  const catalogItem = EXERCISE_CATALOG.find((c) => c.id === ex.exerciseId);
                  const currentTop1Rm = Math.max(
                    0,
                    ...ex.sets.map((s) => estimateOneRepMax(s.weightKg, s.reps))
                  );
                  const isPr = prev && currentTop1Rm > prev.allTimeEst1Rm;

                  return (
                    <div
                      key={ex.exerciseId}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-extrabold text-slate-900">{ex.name}</h3>
                            <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-slate-600 border border-slate-200">
                              {ex.muscleGroup}
                            </span>
                            {isPr && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
                                <Trophy className="h-3 w-3" />
                                NEW PR PACE
                              </span>
                            )}
                          </div>
                          {catalogItem?.tip && (
                            <p className="mt-0.5 text-[11px] text-slate-500">{catalogItem.tip}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveExercises((curr) =>
                              curr.filter((_, i) => i !== exIdx)
                            )
                          }
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Last Session Weight Memory Banner */}
                      {prev ? (
                        <div className="mt-2.5 flex flex-col gap-1 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-xs text-violet-950 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <span className="font-bold">Last ({prev.lastDate}):</span>{' '}
                            <span className="font-mono-num font-bold">
                              {prev.bestLastSet.weightKg} kg × {prev.bestLastSet.reps}
                            </span>{' '}
                            <span className="text-violet-700">
                              (Best PR: {prev.allTimeMaxKg} kg)
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 font-bold text-violet-700">
                            <Sparkles className="h-3 w-3" />
                            {prev.nextTargetText}
                          </span>
                        </div>
                      ) : (
                        <div className="mt-2.5 rounded-lg bg-white px-3 py-1.5 text-[11px] text-slate-500">
                          First time logging this lift — your kg & reps will be remembered for next session!
                        </div>
                      )}

                      {/* Set Rows */}
                      <div className="mt-3 space-y-1.5">
                        <div className="grid grid-cols-12 gap-2 px-1 text-[11px] font-bold uppercase text-slate-400">
                          <span className="col-span-2">Set</span>
                          <span className="col-span-4">Weight (kg)</span>
                          <span className="col-span-3">Reps</span>
                          <span className="col-span-2 text-right">Vol</span>
                          <span className="col-span-1" />
                        </div>

                        {ex.sets.map((s, setIdx) => (
                          <div
                            key={setIdx}
                            className="grid grid-cols-12 items-center gap-2"
                          >
                            <span className="font-mono-num col-span-2 flex h-9 items-center justify-center rounded-lg bg-white text-xs font-extrabold text-slate-600 border border-slate-200">
                              #{setIdx + 1}
                            </span>
                            <div className="col-span-4">
                              <input
                                type="number"
                                step="0.5"
                                min={0}
                                max={1000}
                                value={s.weightKg}
                                onChange={(e) =>
                                  updateSetField(
                                    exIdx,
                                    setIdx,
                                    'weightKg',
                                    Number(e.target.value)
                                  )
                                }
                                className="font-mono-num h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-bold text-slate-900 focus:border-violet-500 focus:outline-none"
                              />
                            </div>
                            <div className="col-span-3">
                              <input
                                type="number"
                                min={0}
                                max={500}
                                value={s.reps}
                                onChange={(e) =>
                                  updateSetField(
                                    exIdx,
                                    setIdx,
                                    'reps',
                                    Number(e.target.value)
                                  )
                                }
                                className="font-mono-num h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-bold text-slate-900 focus:border-violet-500 focus:outline-none"
                              />
                            </div>
                            <span className="font-mono-num col-span-2 text-right text-xs font-semibold text-slate-500">
                              {Math.round(s.weightKg * s.reps)}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeSetRow(exIdx, setIdx)}
                              className="col-span-1 flex justify-center text-slate-400 hover:text-rose-600"
                              aria-label="Remove set"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="mt-2.5 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => addSetRow(exIdx)}
                          className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-700 border border-slate-200 hover:bg-slate-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add Set
                        </button>
                        <button
                          type="button"
                          onClick={() => startRestTimer(90)}
                          className="text-xs font-semibold text-violet-700 hover:underline"
                        >
                          Start 90s Rest
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Notes + Save */}
            {activeExercises.length > 0 && (
              <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Session notes (e.g. felt strong on bench, bump to 62.5 kg next week)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:bg-white focus:outline-none"
                />

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2 text-sm">
                    <Flame className="h-4 w-4 text-violet-600" />
                    <span className="text-slate-600">Total Volume:</span>
                    <span className="font-mono-num font-extrabold text-slate-900">
                      {totalVolumeKg.toLocaleString()} kg
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-violet-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {saving ? 'Saving Workout...' : `Save Workout (${selectedDate})`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Workout History */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center gap-2">
              <History className="h-4 w-4 text-violet-600" />
              <h2 className="font-bold text-slate-900">
                Past Sessions ({workouts.length})
              </h2>
            </div>

            {workouts.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                Complete and save your first workout above to unlock automatic next-session weight tracking.
              </p>
            ) : (
              <div className="space-y-3">
                {workouts.slice(0, 10).map((session) => (
                  <div
                    key={session.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{session.title}</span>
                          <span className="font-mono-num rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-slate-600 border border-slate-200">
                            {session.date}
                          </span>
                        </div>
                        <div className="font-mono-num mt-0.5 text-xs text-slate-500">
                          {session.exercises.length} exercises ·{' '}
                          {session.totalVolumeKg.toLocaleString()} kg volume ·{' '}
                          {session.durationMinutes} min
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => repeatPastWorkout(session)}
                          className="inline-flex items-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-800 hover:bg-violet-100"
                        >
                          <Copy className="h-3 w-3" />
                          Repeat
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteWorkout(session.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {session.exercises.map((ex, i) => {
                        const topSet = ex.sets.reduce(
                          (b, s) => (s.weightKg > b.weightKg ? s : b),
                          ex.sets[0] || { weightKg: 0, reps: 0 }
                        );
                        return (
                          <span
                            key={`${ex.exerciseId}-${i}`}
                            className="font-mono-num rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 border border-slate-200"
                          >
                            {ex.name}: <strong>{topSet.weightKg}kg</strong> × {topSet.reps} ({ex.sets.length}s)
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Exercise Picker Library */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 lg:self-start">
          <h2 className="font-bold text-slate-900">Exercise Library</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Tap any exercise to add it to today&apos;s session
          </p>

          {/* Search */}
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchEx}
              onChange={(e) => setSearchEx(e.target.value)}
              placeholder="Search bench, squat, cable, dumbbell..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm focus:border-violet-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Muscle Group Chips */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {MUSCLE_GROUPS.map((mg) => (
              <button
                key={mg}
                type="button"
                onClick={() => setMuscleFilter(mg)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  muscleFilter === mg
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {mg}
              </button>
            ))}
          </div>

          {/* Custom Exercise Adder */}
          <div className="mt-3 flex gap-1.5">
            <input
              type="text"
              value={customExName}
              onChange={(e) => setCustomExName(e.target.value)}
              placeholder="Or add custom exercise..."
              className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs focus:border-violet-500 focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (!customExName.trim()) return;
                const clean = customExName.trim();
                const id = `custom-${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
                addExerciseToSession(
                  id,
                  clean,
                  muscleFilter === 'All' ? 'Chest' : muscleFilter
                );
                setCustomExName('');
              }}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
            >
              + Custom
            </button>
          </div>

          {/* Exercise List */}
          <div className="mt-3 max-h-[520px] space-y-1.5 overflow-y-auto pr-1">
            {filteredCatalog.map((ex) => {
              const prev = historyByExercise.get(ex.id);
              const added = activeExercises.some((a) => a.exerciseId === ex.id);
              return (
                <button
                  key={ex.id}
                  type="button"
                  disabled={added}
                  onClick={() =>
                    addExerciseToSession(
                      ex.id,
                      ex.name,
                      ex.muscleGroup,
                      ex.defaultSets,
                      ex.defaultReps
                    )
                  }
                  className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition ${
                    added
                      ? 'border-emerald-200 bg-emerald-50/70 opacity-70'
                      : 'border-slate-200 hover:border-violet-400 hover:bg-violet-50/40'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-slate-900">
                      {ex.name}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                      <span>{ex.muscleGroup}</span>
                      <span>·</span>
                      <span>{ex.equipment}</span>
                      {prev && (
                        <span className="font-mono-num font-bold text-violet-700">
                          Last: {prev.bestLastSet.weightKg}kg × {prev.bestLastSet.reps}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="ml-2 shrink-0 text-xs font-bold text-violet-700">
                    {added ? 'Added' : '+ Add'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

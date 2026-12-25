import React, { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Calculator,
  ChefHat,
  Dumbbell,
  ExternalLink,
  Flame,
  LayoutDashboard,
  LogIn,
  LogOut,
  Sparkles,
} from 'lucide-react';
import {
  auth,
  db,
  getStandaloneUrl,
  handleFirestoreError,
  isEmbeddedIframe,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import type {
  DailyCheckin,
  FoodLog,
  MealType,
  Recipe,
  UserProfile,
  WorkoutSession,
} from './types';
import { getTodayIsoDate } from './utils/tdee';
import { DashboardPanel } from './components/DashboardPanel';
import { TdeePanel } from './components/TdeePanel';
import { RecipesPanel } from './components/RecipesPanel';
import { WorkoutsPanel } from './components/WorkoutsPanel';
import { GeminiSettingsModal } from './components/GeminiSettingsModal';

type TabId = 'dashboard' | 'tdee' | 'recipes' | 'workouts';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayIsoDate());

  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [showStandaloneLink, setShowStandaloneLink] = useState(false);

  // Synced user data
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const [checkins, setCheckins] = useState<DailyCheckin[]>([]);

  // UI state
  const [savingProfile, setSavingProfile] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [geminiModalOpen, setGeminiModalOpen] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState<string>(() => {
    try {
      return window.sessionStorage.getItem('macroforge_gemini_key') || '';
    } catch {
      return '';
    }
  });
  const [geminiServerConfigured, setGeminiServerConfigured] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  // Normalize 127.0.0.1 to localhost on load so Firebase Auth popup works cleanly
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.hostname === '127.0.0.1') {
      url.hostname = 'localhost';
      window.location.replace(url.toString());
    }
  }, []);

  // Check if server has GEMINI_API_KEY configured
  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => {
        if (data?.geminiServerConfigured) {
          setGeminiServerConfigured(true);
        }
      })
      .catch(() => {
        // ignore health probe error
      });
  }, []);

  // Gate all Firestore listeners strictly inside onAuthStateChanged
  useEffect(() => {
    let unsubs: Unsubscribe[] = [];

    const clearListeners = () => {
      for (const u of unsubs) u();
      unsubs = [];
    };

    const stopAuth = onAuthStateChanged(auth, (u) => {
      clearListeners();
      setUser(u);
      setAuthReady(true);

      if (!u) {
        setProfile(null);
        setFoodLogs([]);
        setRecipes([]);
        setWorkouts([]);
        setCheckins([]);
        return;
      }

      setAuthNotice(null);
      setShowStandaloneLink(false);

      // 1. User TDEE Profile
      const unsubProfile = onSnapshot(
        doc(db, 'profiles', u.uid),
        (snap) => {
          setProfile(snap.exists() ? (snap.data() as UserProfile) : null);
        },
        (err) => handleFirestoreError(err, OperationType.GET, `profiles/${u.uid}`)
      );

      // 2. Food Logs
      const unsubFood = onSnapshot(
        query(collection(db, 'foodLogs'), where('ownerId', '==', u.uid)),
        (snap) => {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<FoodLog, 'id'>) }))
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setFoodLogs(items);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'foodLogs')
      );

      // 3. Recipes
      const unsubRecipes = onSnapshot(
        query(collection(db, 'recipes'), where('ownerId', '==', u.uid)),
        (snap) => {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Recipe, 'id'>) }))
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
          setRecipes(items);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'recipes')
      );

      // 4. Workouts
      const unsubWorkouts = onSnapshot(
        query(collection(db, 'workouts'), where('ownerId', '==', u.uid)),
        (snap) => {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<WorkoutSession, 'id'>) }))
            .sort((a, b) =>
              b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
            );
          setWorkouts(items);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'workouts')
      );

      // 5. Daily Check-ins (Hydration + Weight)
      const unsubCheckins = onSnapshot(
        query(collection(db, 'dailyCheckins'), where('ownerId', '==', u.uid)),
        (snap) => {
          const items = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<DailyCheckin, 'id'>),
          }));
          setCheckins(items);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'dailyCheckins')
      );

      unsubs = [unsubProfile, unsubFood, unsubRecipes, unsubWorkouts, unsubCheckins];
    });

    return () => {
      clearListeners();
      stopAuth();
    };
  }, []);

  // Ensure authenticated before any Firestore write
  const ensureSignedIn = async (): Promise<User | null> => {
    if (auth.currentUser) return auth.currentUser;
    const res = await signInWithGoogle();
    if (res.user) {
      setAuthNotice(null);
      setShowStandaloneLink(false);
      return res.user;
    }
    if (res.errorMessage) {
      setAuthNotice(res.errorMessage);
    }
    if (res.needsStandaloneBrowser || isEmbeddedIframe()) {
      setShowStandaloneLink(true);
    }
    return null;
  };

  const handleSaveProfile = async (
    data: Omit<UserProfile, 'ownerId' | 'updatedAt'>
  ) => {
    setSavingProfile(true);
    try {
      const currentUser = await ensureSignedIn();
      if (!currentUser) return;
      const payload: UserProfile = {
        ...data,
        ownerId: currentUser.uid,
        updatedAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'profiles', currentUser.uid), payload);
      showToast('TDEE & daily macro targets saved!');
      setActiveTab('dashboard');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `profiles/${auth.currentUser?.uid ?? 'unknown'}`);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogFood = async (
    entry: Omit<FoodLog, 'id' | 'ownerId' | 'createdAt'>
  ) => {
    try {
      const currentUser = await ensureSignedIn();
      if (!currentUser) return;
      await addDoc(collection(db, 'foodLogs'), {
        ...entry,
        ownerId: currentUser.uid,
        createdAt: new Date().toISOString(),
      });
      showToast(`Logged ${entry.name} (${entry.calories} kcal)`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'foodLogs');
    }
  };

  const handleDeleteFood = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'foodLogs', id));
      showToast('Removed food entry');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `foodLogs/${id}`);
    }
  };

  const handleSaveRecipe = async (
    recipe: Omit<Recipe, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => {
    try {
      const currentUser = await ensureSignedIn();
      if (!currentUser) return;
      const now = new Date().toISOString();
      await addDoc(collection(db, 'recipes'), {
        ...recipe,
        ownerId: currentUser.uid,
        createdAt: now,
        updatedAt: now,
      });
      showToast(`Saved recipe: ${recipe.name}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'recipes');
    }
  };

  const handleDeleteRecipe = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'recipes', id));
      showToast('Deleted recipe');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `recipes/${id}`);
    }
  };

  const handleLogRecipeToDay = async (
    recipe: Recipe,
    servingsEaten: number,
    mealType: MealType
  ) => {
    const factor = servingsEaten / Math.max(1, recipe.servings);
    await handleLogFood({
      date: selectedDate,
      mealType,
      name: `${recipe.name} (${recipe.cookingMethod})`.slice(0, 120),
      grams: Math.round(recipe.totalGrams * factor),
      quantityLabel: `${servingsEaten} srv (${Math.round(recipe.totalGrams * factor)} g)`,
      calories: Math.round(recipe.totalCalories * factor),
      protein: Math.round(recipe.totalProtein * factor * 10) / 10,
      carbs: Math.round(recipe.totalCarbs * factor * 10) / 10,
      fat: Math.round(recipe.totalFat * factor * 10) / 10,
      fiber: Math.round(recipe.totalFiber * factor * 10) / 10,
      source: 'recipe',
      recipeId: recipe.id,
    });
  };

  const handleSaveWorkout = async (
    session: Omit<WorkoutSession, 'id' | 'ownerId' | 'createdAt'>
  ) => {
    try {
      const currentUser = await ensureSignedIn();
      if (!currentUser) return;
      await addDoc(collection(db, 'workouts'), {
        ...session,
        ownerId: currentUser.uid,
        createdAt: new Date().toISOString(),
      });
      showToast(`Saved workout: ${session.title} (${session.totalVolumeKg} kg)`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'workouts');
    }
  };

  const handleDeleteWorkout = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'workouts', id));
      showToast('Deleted workout session');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `workouts/${id}`);
    }
  };

  const todayCheckin = useMemo(
    () => checkins.find((c) => c.date === selectedDate) || null,
    [checkins, selectedDate]
  );

  const handleUpdateCheckin = async (patch: {
    waterMl?: number;
    weightKg?: number;
    notes?: string;
  }) => {
    try {
      const currentUser = await ensureSignedIn();
      if (!currentUser) return;
      const docId = `${currentUser.uid}_${selectedDate}`;
      const payload: Omit<DailyCheckin, 'id'> = {
        ownerId: currentUser.uid,
        date: selectedDate,
        waterMl: patch.waterMl ?? todayCheckin?.waterMl ?? 0,
        ...(patch.weightKg !== undefined
          ? { weightKg: patch.weightKg }
          : todayCheckin?.weightKg !== undefined
          ? { weightKg: todayCheckin.weightKg }
          : {}),
        notes: (patch.notes ?? todayCheckin?.notes ?? '').slice(0, 300),
        updatedAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'dailyCheckins', docId), payload);
      if (patch.weightKg !== undefined) {
        showToast(`Logged weight: ${patch.weightKg} kg`);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'dailyCheckins');
    }
  };

  const handleSaveGeminiKey = (key: string) => {
    setGeminiApiKey(key);
    try {
      if (key) {
        window.sessionStorage.setItem('macroforge_gemini_key', key);
      } else {
        window.sessionStorage.removeItem('macroforge_gemini_key');
      }
    } catch {
      // ignore storage errors
    }
    showToast(key ? 'Gemini API key connected for this session' : 'Gemini API key cleared');
  };

  const navItems: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Daily Log', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'tdee', label: 'TDEE & Goals', icon: <Calculator className="h-4 w-4" /> },
    { id: 'recipes', label: 'Recipes', icon: <ChefHat className="h-4 w-4" /> },
    { id: 'workouts', label: 'Workouts', icon: <Dumbbell className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20 lg:pb-8">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 shadow-xs">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-extrabold tracking-tight text-slate-900">
                MacroForge
              </div>
              <div className="hidden text-[11px] font-medium text-slate-500 sm:block">
                Calories · Recipes · Strength
              </div>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden items-center gap-1 rounded-xl bg-slate-100 p-1 lg:flex">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                  activeTab === item.id
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Actions: Gemini AI + Google Sign-In */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setGeminiModalOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                geminiApiKey || geminiServerConfigured
                  ? 'border-violet-200 bg-violet-50 text-violet-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-violet-600" />
              <span className="hidden sm:inline">
                {geminiApiKey || geminiServerConfigured ? 'Gemini Ready' : 'Gemini AI'}
              </span>
            </button>

            {authReady && user ? (
              <div className="flex items-center gap-2">
                <span className="hidden max-w-[140px] truncate text-xs font-semibold text-slate-600 md:inline">
                  {user.displayName || user.email}
                </span>
                <button
                  type="button"
                  onClick={() => signOutUser()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => ensureSignedIn()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-slate-800"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign in with Google
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* Auth / Embedded Iframe Banner */}
        {(authNotice || showStandaloneLink) && (
          <div className="mb-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950 sm:flex-row sm:items-center">
            <div>
              <div className="font-bold">Sign-In Required to Save Data</div>
              <p className="mt-0.5 text-amber-800">
                {authNotice ||
                  'Embedded previews can block Google Sign-In popups. Open the app in a full browser tab to sign in.'}
              </p>
            </div>
            <a
              href={getStandaloneUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-950"
            >
              Open in Browser to Sign In
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <DashboardPanel
            selectedDate={selectedDate}
            onChangeDate={setSelectedDate}
            profile={profile}
            foodLogs={foodLogs}
            recipes={recipes}
            todayCheckin={todayCheckin}
            recentCheckins={checkins}
            geminiApiKey={geminiApiKey}
            geminiServerConfigured={geminiServerConfigured}
            onOpenGeminiSettings={() => setGeminiModalOpen(true)}
            onGoToTdee={() => setActiveTab('tdee')}
            onLogFood={handleLogFood}
            onDeleteFood={handleDeleteFood}
            onUpdateCheckin={handleUpdateCheckin}
          />
        )}

        {activeTab === 'tdee' && (
          <TdeePanel
            profile={profile}
            onSaveProfile={handleSaveProfile}
            saving={savingProfile}
          />
        )}

        {activeTab === 'recipes' && (
          <RecipesPanel
            recipes={recipes}
            geminiApiKey={geminiApiKey}
            geminiServerConfigured={geminiServerConfigured}
            onOpenGeminiSettings={() => setGeminiModalOpen(true)}
            onSaveRecipe={handleSaveRecipe}
            onDeleteRecipe={handleDeleteRecipe}
            onLogRecipeToDay={handleLogRecipeToDay}
          />
        )}

        {activeTab === 'workouts' && (
          <WorkoutsPanel
            selectedDate={selectedDate}
            workouts={workouts}
            onSaveWorkout={handleSaveWorkout}
            onDeleteWorkout={handleDeleteWorkout}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed right-0 bottom-0 left-0 z-30 border-t border-slate-200 bg-white/95 px-2 py-2 backdrop-blur-md lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-bold transition ${
                activeTab === item.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed right-4 bottom-20 z-40 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-lg lg:bottom-6">
          {toast}
        </div>
      )}

      {/* Gemini Settings Modal */}
      <GeminiSettingsModal
        open={geminiModalOpen}
        apiKey={geminiApiKey}
        serverConfigured={geminiServerConfigured}
        onSaveKey={handleSaveGeminiKey}
        onClose={() => setGeminiModalOpen(false)}
      />
    </div>
  );
}

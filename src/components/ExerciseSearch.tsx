import { useState, useEffect, useMemo } from 'react';
import { Search, Loader2, AlertCircle, ChevronDown, Dumbbell, ChevronUp, Flame, Target, Sparkles, Zap, X, Calendar, RefreshCw, Utensils, Droplets, Flame as FlameIcon } from 'lucide-react';
import {
  searchExercises,
  exerciseTypes,
  muscleGroups,
  difficultyLevels,
  formatExerciseType,
  formatMuscleGroup,
  getProfileRecommendations,
  generateWorkoutPlan,
  getDefaultWorkoutGoal,
  getDefaultDifficultyForPlan,
  workoutGoalOptions,
  type Exercise,
  type ExerciseFilters,
  type ExerciseType,
  type MuscleGroup,
  type Difficulty,
  type ExerciseRecommendation,
  type WorkoutGoal,
  type WorkoutPlan,
} from '../lib/exercise';
import { calculateWellness, generateWellnessRecommendations, type UserProfile, type WellnessResult, type WellnessRecommendation } from '../utils/wellness';

interface ExerciseSearchProps {
  profile: UserProfile | null;
}

export default function ExerciseSearch({ profile }: ExerciseSearchProps) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [activeRec, setActiveRec] = useState<ExerciseRecommendation | null>(null);

  const [nameQuery, setNameQuery] = useState('');
  const [selectedType, setSelectedType] = useState<ExerciseType | ''>('');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | ''>('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | ''>('beginner');

  // Workout plan state
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planGoal, setPlanGoal] = useState<WorkoutGoal>(() => getDefaultWorkoutGoal(profile ? {
    fitnessGoal: profile.fitnessGoal,
    workout: profile.workout,
    activityLevel: profile.activityLevel,
  } : null));
  const [planDifficulty, setPlanDifficulty] = useState<Difficulty>(() =>
    profile ? getDefaultDifficultyForPlan(profile.activityLevel) : 'beginner'
  );

  // Wellness state
  const wellness = useMemo<WellnessResult | null>(() => {
    if (!profile || !profile.heightCm || !profile.weightKg || !profile.age) return null;
    return calculateWellness(profile);
  }, [profile]);

  const wellnessRecommendations = useMemo<WellnessRecommendation[]>(() => {
    if (!profile || !wellness) return [];
    return generateWellnessRecommendations(profile, wellness);
  }, [profile, wellness]);

  const recommendations = useMemo(() => {
    if (!profile) return [];
    return getProfileRecommendations({
      fitnessGoal: profile.fitnessGoal,
      workout: profile.workout,
      activityLevel: profile.activityLevel,
    });
  }, [profile]);

  const handleSearch = async (filters?: ExerciseFilters) => {
    setLoading(true);
    setError('');
    setSearched(true);

    const f = filters || {};
    if (!filters) {
      if (nameQuery.trim()) f.name = nameQuery.trim();
      if (selectedType) f.type = selectedType;
      if (selectedMuscle) f.muscle = selectedMuscle;
      if (selectedDifficulty) f.difficulty = selectedDifficulty;
    }

    try {
      const data = await searchExercises(f);
      setExercises(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search exercises');
      setExercises([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRecommendationClick = (rec: ExerciseRecommendation) => {
    setActiveRec(rec);
    setNameQuery('');
    setSelectedType(rec.filters.type || '');
    setSelectedMuscle(rec.filters.muscle || '');
    setSelectedDifficulty(rec.filters.difficulty || '');
    handleSearch(rec.filters);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      setActiveRec(null);
      handleSearch();
    }
  };

  const clearFilters = () => {
    setNameQuery('');
    setSelectedType('');
    setSelectedMuscle('');
    setSelectedDifficulty('');
    setActiveRec(null);
  };

  const hasActiveFilters = nameQuery || selectedType || selectedMuscle || selectedDifficulty;

  const handleGeneratePlan = async () => {
    setPlanLoading(true);
    setWorkoutPlan(null);
    try {
      const plan = await generateWorkoutPlan(planGoal, planDifficulty);
      setWorkoutPlan(plan);
    } catch (err) {
      console.error('Failed to generate plan:', err);
    } finally {
      setPlanLoading(false);
    }
  };

  useEffect(() => {
    handleSearch();
  }, []);

  const difficultyChipColors: Record<string, string> = {
    beginner: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/50',
    intermediate: 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/50',
    expert: 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-red-200 dark:border-red-700 hover:bg-red-100 dark:hover:bg-red-900/50',
  };

  const difficultyChipActiveColors: Record<string, string> = {
    beginner: 'bg-emerald-500 dark:bg-emerald-600 text-white border-emerald-500 dark:border-emerald-600',
    intermediate: 'bg-amber-500 dark:bg-amber-600 text-white border-amber-500 dark:border-amber-600',
    expert: 'bg-red-500 dark:bg-red-600 text-white border-red-500 dark:border-red-600',
  };

  return (
    <main className="flex-1 flex flex-col px-4 sm:px-6 py-8">
      <div className="max-w-5xl mx-auto w-full">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 dark:text-slate-50 mb-2">
            Exercise & Workout
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            {profile ? `Personalized for your ${profile.fitnessGoal.replace(/_/g, ' ')} goal` : 'Discover exercises for your fitness goals.'}
          </p>
        </div>

        {/* Wellness Recommendations */}
        {profile && wellness && wellnessRecommendations.length > 0 && (
          <div className="mb-6 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FlameIcon className="w-5 h-5 text-teal-500" />
                <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">Your Wellness Targets</h2>
              </div>
              {wellness && (
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                  wellness.bmiCategory === 'Underweight'
                    ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-700'
                    : wellness.bmiCategory === 'Normal'
                      ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-700'
                      : 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-red-200 dark:border-red-700'
                }`}>
                  BMI: {wellness.bmi} ({wellness.bmiCategory})
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
              {wellnessRecommendations.map((rec) => (
                <WellnessCard key={rec.id} recommendation={rec} />
              ))}
            </div>
          </div>
        )}

        {!profile && (
          <div className="mb-6 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-slate-400 dark:text-slate-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Complete your profile for personalized recommendations</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Get custom calorie targets, workout plans, and nutrition tips.</p>
              </div>
            </div>
          </div>
        )}

        {profile && recommendations.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-teal-500" />
              <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Recommended for You</h2>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
              {recommendations.map((rec, idx) => {
                const isActive = activeRec?.label === rec.label;
                return (
                  <button
                    key={idx}
                    onClick={() => handleRecommendationClick(rec)}
                    className={`flex-shrink-0 flex items-start gap-3 p-4 rounded-xl border text-left transition-all duration-200 hover:scale-[1.02] active:scale-[0.99] ${
                      isActive
                        ? 'border-teal-300 dark:border-teal-600 bg-teal-50 dark:bg-teal-900/30 shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-teal-200 dark:hover:border-teal-700'
                    }`}
                  >
                    <div className={`mt-0.5 flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${isActive ? 'bg-teal-100 dark:bg-teal-800/60' : 'bg-slate-100 dark:bg-slate-700'}`}>
                      <Zap className={`w-4 h-4 ${isActive ? 'text-teal-500' : 'text-slate-400 dark:text-slate-500'}`} />
                    </div>
                    <div>
                      <p className={`text-sm font-semibold mb-0.5 ${isActive ? 'text-teal-600 dark:text-teal-400' : 'text-slate-700 dark:text-slate-300'}`}>
                        {rec.label}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                        {rec.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Workout Plan Generator */}
        <div className="mb-6 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-teal-500" />
            <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">Workout Plan Generator</h2>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                Fitness Goal
              </label>
              <div className="relative">
                <select
                  value={planGoal}
                  onChange={(e) => setPlanGoal(e.target.value as WorkoutGoal)}
                  className="w-full appearance-none px-4 py-2.5 pr-10 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm outline-none focus:border-teal-400 dark:focus:border-teal-500 transition-colors cursor-pointer"
                >
                  {workoutGoalOptions.map((g) => (
                    <option key={g.id} value={g.id}>{g.label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                {workoutGoalOptions.find(g => g.id === planGoal)?.description}
              </p>
            </div>

            <div className="sm:w-40">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                Difficulty
              </label>
              <div className="relative">
                <select
                  value={planDifficulty}
                  onChange={(e) => setPlanDifficulty(e.target.value as Difficulty)}
                  className="w-full appearance-none px-4 py-2.5 pr-10 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm outline-none focus:border-teal-400 dark:focus:border-teal-500 transition-colors cursor-pointer"
                >
                  {difficultyLevels.map((d) => (
                    <option key={d.id} value={d.id}>{d.label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <button
            onClick={handleGeneratePlan}
            disabled={planLoading}
            className="w-full sm:w-auto px-6 py-2.5 rounded-lg text-sm font-medium bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-200 dark:shadow-teal-900/40 hover:opacity-90 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {planLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Generate Workout Plan
          </button>

          {/* Workout Plan Display */}
          {workoutPlan && (
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Your {workoutGoalOptions.find(g => g.id === workoutPlan.goal)?.label} Plan
                </h3>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                  workoutPlan.days[0]?.difficulty === 'beginner'
                    ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-700'
                    : workoutPlan.days[0]?.difficulty === 'intermediate'
                      ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-700'
                      : 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-red-200 dark:border-red-700'
                }`}>
                  {workoutPlan.days[0]?.difficulty}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {workoutPlan.days.map((day) => (
                  <WorkoutDayCard key={day.day} day={day} />
                ))}
              </div>
            </div>
          )}

          {planLoading && (
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-700">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-4 animate-pulse">
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-3" />
                    <div className="space-y-2">
                      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/3" />
                      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mb-6 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={nameQuery}
                onChange={(e) => { setNameQuery(e.target.value); setActiveRec(null); }}
                onKeyDown={handleKeyDown}
                placeholder="Search exercises..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm outline-none focus:border-teal-400 dark:focus:border-teal-500 transition-colors"
              />
            </div>
            <button
              disabled={loading}
              onClick={() => { setActiveRec(null); handleSearch(); }}
              className="px-6 py-2.5 rounded-lg text-sm font-medium bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-200 dark:shadow-teal-900/40 hover:opacity-90 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Search
            </button>
          </div>

          {/* Difficulty filter chips */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">Difficulty:</span>
            {difficultyLevels.map((d) => (
              <button
                key={d.id}
                onClick={() => {
                  setSelectedDifficulty(selectedDifficulty === d.id ? '' : d.id);
                  setActiveRec(null);
                }}
                className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 ${
                  selectedDifficulty === d.id
                    ? difficultyChipActiveColors[d.id]
                    : difficultyChipColors[d.id]
                }`}
              >
                {d.label}
                {selectedDifficulty === d.id && <X className="w-3 h-3 ml-1.5" />}
              </button>
            ))}
          </div>

          {/* Muscle group quick chips */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">Muscle:</span>
            {muscleGroups.slice(0, 8).map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setSelectedMuscle(selectedMuscle === m.id ? '' : m.id);
                  setActiveRec(null);
                }}
                className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 ${
                  selectedMuscle === m.id
                    ? 'bg-teal-500 dark:bg-teal-600 text-white border-teal-500 dark:border-teal-600'
                    : 'bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600'
                }`}
              >
                {m.label}
                {selectedMuscle === m.id && <X className="w-3 h-3 ml-1.5" />}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            <span>{showFilters ? 'Hide More Filters' : 'More Filters'}</span>
            {hasActiveFilters && (
              <span className="ml-2 px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900/40 text-teal-600 dark:text-teal-400 text-xs">
                Active
              </span>
            )}
          </button>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                    Workout Type
                  </label>
                  <div className="relative">
                    <select
                      value={selectedType}
                      onChange={(e) => { setSelectedType(e.target.value as ExerciseType | ''); setActiveRec(null); }}
                      className="w-full appearance-none px-4 py-2.5 pr-10 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm outline-none focus:border-teal-400 dark:focus:border-teal-500 transition-colors cursor-pointer"
                    >
                      <option value="">All Types</option>
                      {exerciseTypes.map((t) => (
                        <option key={t.id} value={t.id}>{t.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                    Muscle Group
                  </label>
                  <div className="relative">
                    <select
                      value={selectedMuscle}
                      onChange={(e) => { setSelectedMuscle(e.target.value as MuscleGroup | ''); setActiveRec(null); }}
                      className="w-full appearance-none px-4 py-2.5 pr-10 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm outline-none focus:border-teal-400 dark:focus:border-teal-500 transition-colors cursor-pointer"
                    >
                      <option value="">All Muscles</option>
                      {muscleGroups.map((m) => (
                        <option key={m.id} value={m.id}>{m.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-900/20 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 animate-pulse">
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-3" />
                <div className="flex gap-1.5 mb-4">
                  <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded-full w-16" />
                  <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded-full w-20" />
                </div>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="h-12 bg-slate-100 dark:bg-slate-700/50 rounded-lg" />
                  <div className="h-12 bg-slate-100 dark:bg-slate-700/50 rounded-lg" />
                </div>
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-24" />
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {searched && exercises.length === 0 && !loading && !error && (
          <div className="text-center py-16 px-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
              <Dumbbell className="w-8 h-8 text-slate-300 dark:text-slate-600" />
            </div>
            <h3 className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-1">
              No exercises found
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
              {hasActiveFilters
                ? 'Try removing some filters or searching with different criteria.'
                : 'Start by searching for an exercise name, or use the filters above to browse by difficulty, muscle group, or workout type.'}
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-700 hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                Clear filters
              </button>
            )}
          </div>
        )}

        {exercises.length > 0 && !loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {exercises.map((exercise, idx) => (
              <ExerciseCard key={`${exercise.name}-${idx}`} exercise={exercise} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function ExerciseCard({ exercise }: { exercise: Exercise }) {
  const [expanded, setExpanded] = useState(false);
  const difficulty = difficultyLevels.find((d) => d.id === exercise.difficulty);
  const difficultyColorMap: Record<string, string> = {
    emerald: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-700',
    amber: 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-700',
    red: 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-red-200 dark:border-red-700',
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
      <div className="p-5">
        <div className="mb-3">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm leading-snug capitalize">
            {exercise.name}
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-cyan-50 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-700">
            {formatExerciseType(exercise.type)}
          </span>
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${difficultyColorMap[difficulty?.color || 'amber']}`}>
            {difficulty?.label}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs mb-4">
          <div className="rounded-lg bg-slate-50 dark:bg-slate-700/50 p-2.5">
            <div className="flex items-center gap-1.5 mb-1">
              <Flame className="w-3 h-3 text-slate-400" />
              <span className="text-slate-500 dark:text-slate-400">Muscle</span>
            </div>
            <p className="font-medium text-slate-700 dark:text-slate-300">
              {formatMuscleGroup(exercise.muscle)}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-slate-700/50 p-2.5">
            <div className="flex items-center gap-1.5 mb-1">
              <Target className="w-3 h-3 text-slate-400" />
              <span className="text-slate-500 dark:text-slate-400">Equipment</span>
            </div>
            <p className="font-medium text-slate-700 dark:text-slate-300 capitalize">
              {exercise.equipment || 'None'}
            </p>
          </div>
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1.5 text-xs text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
        >
          {expanded ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Hide Instructions</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Show Instructions</span>
            </>
          )}
        </button>
      </div>

      {expanded && (
        <div className="px-5 pb-5 pt-0">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600">
            <div className="flex items-start gap-2 mb-2">
              <Flame className="w-4 h-4 text-teal-500 flex-shrink-0 mt-0.5" />
              <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">How to Perform</h4>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {exercise.instructions}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function WorkoutDayCard({ day }: { day: { day: number; title: string; exercises: { exercise: Exercise; sets: number; reps: string }[]; difficulty: Difficulty } }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">{day.title}</h4>
        <span className="text-xs text-slate-400 dark:text-slate-500">Day {day.day}</span>
      </div>
      {day.exercises.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">No exercises available</p>
      ) : (
        <div className="space-y-2">
          {day.exercises.map((item, idx) => (
            <div key={idx} className="text-xs">
              <p className="font-medium text-slate-700 dark:text-slate-300 capitalize truncate">
                {item.exercise.name}
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                {item.sets} sets x {item.reps}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function WellnessCard({ recommendation }: { recommendation: WellnessRecommendation }) {
  const iconMap = {
    calories: <Flame className="w-4 h-4 text-orange-500" />,
    protein: <Target className="w-4 h-4 text-purple-500" />,
    water: <Droplets className="w-4 h-4 text-blue-500" />,
    exercise: <Dumbbell className="w-4 h-4 text-teal-500" />,
    nutrition: <Utensils className="w-4 h-4 text-green-500" />,
  };

  const bgMap = {
    calories: 'bg-orange-50 dark:bg-orange-900/20',
    protein: 'bg-purple-50 dark:bg-purple-900/20',
    water: 'bg-blue-50 dark:bg-blue-900/20',
    exercise: 'bg-teal-50 dark:bg-teal-900/20',
    nutrition: 'bg-green-50 dark:bg-green-900/20',
  };

  return (
    <div className={`rounded-xl p-3 ${bgMap[recommendation.icon]}`}>
      <div className="flex items-center gap-2 mb-1.5">
        {iconMap[recommendation.icon]}
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{recommendation.title}</span>
      </div>
      <p className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-1">{recommendation.value}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">{recommendation.description}</p>
    </div>
  );
}

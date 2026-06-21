const EXERCISE_API_KEY = import.meta.env.VITE_EXERCISE_API_KEY;
const BASE_URL = 'https://api.api-ninjas.com/v1/exercises';

export type ExerciseType = 'cardio' | 'olympic_weightlifting' | 'plyometrics' | 'powerlifting' | 'strength' | 'stretching' | 'strongman';
export type MuscleGroup = 'abdominals' | 'abductors' | 'adductors' | 'biceps' | 'calves' | 'chest' | 'forearms' | 'glutes' | 'hamstrings' | 'lats' | 'lower_back' | 'middle_back' | 'neck' | 'quadriceps' | 'shoulders' | 'traps' | 'triceps';
export type Difficulty = 'beginner' | 'intermediate' | 'expert';

export interface Exercise {
  name: string;
  type: ExerciseType;
  muscle: MuscleGroup;
  equipment: string;
  difficulty: Difficulty;
  instructions: string;
}

export interface ExerciseFilters {
  name?: string;
  type?: ExerciseType;
  muscle?: MuscleGroup;
  difficulty?: Difficulty;
}

export async function searchExercises(filters: ExerciseFilters = {}): Promise<Exercise[]> {
  const buildUrl = (f: ExerciseFilters): string | null => {
    const params = new URLSearchParams();
    if (f.name) params.append('name', f.name);
    if (f.type) params.append('type', f.type);
    if (f.muscle) params.append('muscle', f.muscle);
    if (f.difficulty) params.append('difficulty', f.difficulty);
    if (params.toString() === '') return null;
    return `${BASE_URL}?${params}`;
  };

  const doFetch = async (url: string): Promise<{ ok: boolean; status: number; data: Exercise[] | null }> => {
    const res = await fetch(url, {
      headers: { 'X-Api-Key': EXERCISE_API_KEY },
    });
    if (!res.ok) return { ok: false, status: res.status, data: null };
    const data: Exercise[] = await res.json();
    return { ok: true, status: res.status, data };
  };

  const filterStrategies: ExerciseFilters[] = [];

  if (filters.name || filters.type || filters.muscle || filters.difficulty) {
    filterStrategies.push(filters);
  }
  if (filters.type && filters.difficulty) {
    filterStrategies.push({ type: filters.type });
  }
  if (filters.muscle && filters.difficulty) {
    filterStrategies.push({ muscle: filters.muscle });
  }
  if (filters.type && filters.muscle) {
    filterStrategies.push({ type: filters.type });
  }
  if (filters.difficulty) {
    filterStrategies.push({ difficulty: filters.difficulty });
  }
  if (filters.type) {
    filterStrategies.push({ type: filters.type });
  }
  if (filters.muscle) {
    filterStrategies.push({ muscle: filters.muscle });
  }

  for (const f of filterStrategies) {
    const url = buildUrl(f);
    if (!url) continue;
    const result = await doFetch(url);
    if (result.ok && result.data && result.data.length > 0) {
      return result.data;
    }
  }

  const fallbackUrl = buildUrl({ type: 'strength' });
  if (fallbackUrl) {
    const result = await doFetch(fallbackUrl);
    if (result.ok && result.data) return result.data;
  }

  return [];
}

export const exerciseTypes: { id: ExerciseType; label: string }[] = [
  { id: 'cardio', label: 'Cardio' },
  { id: 'olympic_weightlifting', label: 'Olympic Weightlifting' },
  { id: 'plyometrics', label: 'Plyometrics' },
  { id: 'powerlifting', label: 'Powerlifting' },
  { id: 'strength', label: 'Strength' },
  { id: 'stretching', label: 'Stretching' },
  { id: 'strongman', label: 'Strongman' },
];

export const muscleGroups: { id: MuscleGroup; label: string }[] = [
  { id: 'abdominals', label: 'Abdominals' },
  { id: 'abductors', label: 'Abductors' },
  { id: 'adductors', label: 'Adductors' },
  { id: 'biceps', label: 'Biceps' },
  { id: 'calves', label: 'Calves' },
  { id: 'chest', label: 'Chest' },
  { id: 'forearms', label: 'Forearms' },
  { id: 'glutes', label: 'Glutes' },
  { id: 'hamstrings', label: 'Hamstrings' },
  { id: 'lats', label: 'Lats' },
  { id: 'lower_back', label: 'Lower Back' },
  { id: 'middle_back', label: 'Middle Back' },
  { id: 'neck', label: 'Neck' },
  { id: 'quadriceps', label: 'Quadriceps' },
  { id: 'shoulders', label: 'Shoulders' },
  { id: 'traps', label: 'Traps' },
  { id: 'triceps', label: 'Triceps' },
];

export const difficultyLevels: { id: Difficulty; label: string; color: string }[] = [
  { id: 'beginner', label: 'Beginner', color: 'emerald' },
  { id: 'intermediate', label: 'Intermediate', color: 'amber' },
  { id: 'expert', label: 'Expert', color: 'red' },
];

export function formatExerciseType(type: ExerciseType): string {
  const typeMap: Record<ExerciseType, string> = {
    cardio: 'Cardio',
    olympic_weightlifting: 'Olympic Weightlifting',
    plyometrics: 'Plyometrics',
    powerlifting: 'Powerlifting',
    strength: 'Strength',
    stretching: 'Stretching',
    strongman: 'Strongman',
  };
  return typeMap[type] || type;
}

export function formatMuscleGroup(muscle: MuscleGroup): string {
  return muscle.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export type FitnessGoal = 'weight_loss' | 'weight_gain' | 'muscle_gain' | 'maintain' | 'flexibility';
export type WorkoutPref = 'gym' | 'yoga' | 'cardio' | 'home' | 'none';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very_active';

interface ProfileForRecommendation {
  fitnessGoal: FitnessGoal;
  workout: WorkoutPref;
  activityLevel: ActivityLevel;
}

const GOAL_TYPE_MAP: Record<FitnessGoal, ExerciseType[]> = {
  weight_loss: ['cardio', 'plyometrics', 'strength'],
  weight_gain: ['strength', 'powerlifting', 'olympic_weightlifting'],
  muscle_gain: ['strength', 'powerlifting', 'olympic_weightlifting'],
  maintain: ['strength', 'cardio', 'stretching'],
  flexibility: ['stretching', 'yoga' as ExerciseType],
};

const GOAL_MUSCLE_MAP: Record<FitnessGoal, MuscleGroup[]> = {
  weight_loss: ['quadriceps', 'hamstrings', 'glutes', 'abdominals', 'shoulders'],
  weight_gain: ['chest', 'back' as MuscleGroup, 'shoulders', 'quadriceps', 'triceps'],
  muscle_gain: ['chest', 'lats', 'shoulders', 'quadriceps', 'biceps', 'triceps'],
  maintain: ['abdominals', 'chest', 'quadriceps', 'shoulders'],
  flexibility: ['hamstrings', 'shoulders', 'lower_back', 'calves', 'abdominals'],
};

const GOAL_DIFFICULTY_MAP: Record<ActivityLevel, Difficulty> = {
  sedentary: 'beginner',
  light: 'beginner',
  moderate: 'intermediate',
  very_active: 'expert',
};

export interface ExerciseRecommendation {
  filters: ExerciseFilters;
  label: string;
  description: string;
}

export function getProfileRecommendations(profile: ProfileForRecommendation): ExerciseRecommendation[] {
  const recommendations: ExerciseRecommendation[] = [];
  const goalTypes = GOAL_TYPE_MAP[profile.fitnessGoal] || ['strength'];
  const goalMuscles = GOAL_MUSCLE_MAP[profile.fitnessGoal] || [];
  const baseDifficulty = GOAL_DIFFICULTY_MAP[profile.activityLevel];

  if (profile.workout === 'yoga' || profile.fitnessGoal === 'flexibility') {
    recommendations.push({
      filters: { type: 'stretching', difficulty: baseDifficulty },
      label: 'Flexibility & Recovery',
      description: 'Stretching routines matched to your flexibility goals.',
    });
  }

  if (profile.workout === 'cardio' || profile.fitnessGoal === 'weight_loss') {
    recommendations.push({
      filters: { type: 'cardio', difficulty: baseDifficulty },
      label: 'Fat Burning Cardio',
      description: 'Cardio exercises to support your weight loss journey.',
    });
  }

  recommendations.push({
    filters: { type: goalTypes[0], muscle: goalMuscles[0], difficulty: baseDifficulty },
    label: goalTypes[0] === 'strength' ? 'Strength Foundations' : `${formatExerciseType(goalTypes[0])} Focus`,
    description: `Exercises targeting ${formatMuscleGroup(goalMuscles[0])} aligned with your ${profile.fitnessGoal.replace('_', ' ')} goal.`,
  });

  if (goalMuscles.length > 1) {
    recommendations.push({
      filters: { type: goalTypes[Math.min(1, goalTypes.length - 1)], muscle: goalMuscles[1], difficulty: baseDifficulty },
      label: 'Secondary Muscle Group',
      description: `Target your ${formatMuscleGroup(goalMuscles[1])} for balanced development.`,
    });
  }

  if (baseDifficulty === 'beginner') {
    recommendations.push({
      filters: { difficulty: 'beginner', type: goalTypes[0] },
      label: 'Beginner Friendly',
      description: 'Easy-to-follow exercises perfect for building a foundation.',
    });
  }

  return recommendations;
}

export function buildExerciseContextForAI(profile: ProfileForRecommendation): string {
  const recs = getProfileRecommendations(profile);
  const types = GOAL_TYPE_MAP[profile.fitnessGoal] || ['strength'];
  const muscles = GOAL_MUSCLE_MAP[profile.fitnessGoal] || [];
  return `Exercise preferences: Goal=${profile.fitnessGoal.replace(/_/g, ' ')}, Workout type=${profile.workout}, Activity level=${profile.activityLevel}. Recommended exercise types: ${types.map(formatExerciseType).join(', ')}. Key muscle groups: ${muscles.map(formatMuscleGroup).join(', ')}. Suggested difficulty: ${GOAL_DIFFICULTY_MAP[profile.activityLevel]}. Top recommendation: ${recs[0]?.label} - ${recs[0]?.description}`;
}

export type WorkoutGoal = 'weight_loss' | 'weight_gain' | 'muscle_gain' | 'flexibility' | 'general_fitness';

export interface WorkoutDay {
  day: number;
  title: string;
  exercises: {
    exercise: Exercise;
    sets: number;
    reps: string;
  }[];
  difficulty: Difficulty;
}

export interface WorkoutPlan {
  goal: WorkoutGoal;
  days: WorkoutDay[];
}

const WORKOUT_GOAL_CONFIG: Record<WorkoutGoal, {
  types: ExerciseType[];
  muscles: MuscleGroup[];
  days: number;
  setsReps: { sets: number; reps: string };
}> = {
  weight_loss: {
    types: ['cardio', 'plyometrics', 'strength'],
    muscles: ['quadriceps', 'hamstrings', 'glutes', 'abdominals', 'calves'],
    days: 4,
    setsReps: { sets: 3, reps: '12-15' },
  },
  weight_gain: {
    types: ['strength', 'powerlifting'],
    muscles: ['chest', 'shoulders', 'quadriceps', 'triceps', 'biceps'],
    days: 4,
    setsReps: { sets: 4, reps: '8-10' },
  },
  muscle_gain: {
    types: ['strength', 'powerlifting'],
    muscles: ['chest', 'lats', 'shoulders', 'quadriceps', 'biceps', 'triceps'],
    days: 5,
    setsReps: { sets: 4, reps: '8-12' },
  },
  flexibility: {
    types: ['stretching'],
    muscles: ['hamstrings', 'shoulders', 'lower_back', 'calves', 'abdominals'],
    days: 4,
    setsReps: { sets: 2, reps: '30 sec hold' },
  },
  general_fitness: {
    types: ['cardio', 'strength', 'stretching'],
    muscles: ['abdominals', 'chest', 'quadriceps', 'shoulders', 'hamstrings'],
    days: 3,
    setsReps: { sets: 3, reps: '10-12' },
  },
};

const DAY_TITLES: Record<WorkoutGoal, string[]> = {
  weight_loss: ['Fat Burn', 'Lower Body', 'Core & Cardio', 'Full Body'],
  weight_gain: ['Upper Body Push', 'Upper Body Pull', 'Lower Body', 'Full Body'],
  muscle_gain: ['Chest & Triceps', 'Back & Biceps', 'Shoulders', 'Legs', 'Core'],
  flexibility: ['Lower Body Stretch', 'Upper Body Stretch', 'Full Body Flow', 'Recovery'],
  general_fitness: ['Cardio', 'Strength', 'Flexibility'],
};

export async function generateWorkoutPlan(
  goal: WorkoutGoal,
  difficulty: Difficulty = 'beginner'
): Promise<WorkoutPlan> {
  const config = WORKOUT_GOAL_CONFIG[goal];
  const days: WorkoutDay[] = [];

  for (let i = 0; i < config.days; i++) {
    const typeIndex = i % config.types.length;
    const muscleIndex = i % config.muscles.length;
    const exerciseType = config.types[typeIndex];
    const muscleGroup = config.muscles[muscleIndex];

    let exercises = await searchExercises({
      type: exerciseType,
      difficulty,
    });

    if (exercises.length === 0) {
      exercises = await searchExercises({ difficulty });
    }

    const filteredByMuscle = exercises.filter(e => e.muscle === muscleGroup);
    const exercisesToUse = filteredByMuscle.length >= 3
      ? filteredByMuscle.slice(0, 4)
      : exercises.slice(0, 4);

    const dayExercises = exercisesToUse.map(exercise => ({
      exercise,
      sets: config.setsReps.sets,
      reps: config.setsReps.reps,
    }));

    days.push({
      day: i + 1,
      title: DAY_TITLES[goal][i] || `Day ${i + 1}`,
      exercises: dayExercises,
      difficulty,
    });
  }

  return { goal, days };
}

export function getDefaultWorkoutGoal(profile: ProfileForRecommendation | null): WorkoutGoal {
  if (!profile) return 'general_fitness';
  if (profile.fitnessGoal === 'weight_loss') return 'weight_loss';
  if (profile.fitnessGoal === 'weight_gain') return 'weight_gain';
  if (profile.fitnessGoal === 'muscle_gain') return 'muscle_gain';
  if (profile.fitnessGoal === 'flexibility') return 'flexibility';
  return 'general_fitness';
}

export function getDefaultDifficultyForPlan(activityLevel: ActivityLevel): Difficulty {
  return GOAL_DIFFICULTY_MAP[activityLevel] || 'beginner';
}

export const workoutGoalOptions: { id: WorkoutGoal; label: string; description: string }[] = [
  { id: 'weight_loss', label: 'Weight Loss', description: 'Burn fat with cardio and high-rep strength' },
  { id: 'weight_gain', label: 'Weight Gain', description: 'Build mass with compound lifts and higher calories' },
  { id: 'muscle_gain', label: 'Muscle Gain', description: 'Hypertrophy focus with split training' },
  { id: 'flexibility', label: 'Flexibility', description: 'Stretching and mobility routines' },
  { id: 'general_fitness', label: 'General Fitness', description: 'Balanced mix of cardio, strength, and stretching' },
];

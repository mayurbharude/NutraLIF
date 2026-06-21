export type DietPref = 'veg' | 'non-veg' | 'vegan' | 'keto';
export type FitnessGoal = 'weight_loss' | 'weight_gain' | 'muscle_gain' | 'maintain' | 'flexibility';
export type WorkoutPref = 'gym' | 'yoga' | 'cardio' | 'home' | 'none';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very_active';
export type Gender = 'male' | 'female' | 'other';

export interface UserProfile {
  name: string;
  email: string;
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  country: string;
  diet: DietPref;
  fitnessGoal: FitnessGoal;
  workout: WorkoutPref;
  activityLevel: ActivityLevel;
}

export interface WellnessResult {
  bmi: number;
  bmiCategory: string;
  dailyCalories: number;
  dailyProteinG: number;
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very_active: 1.725,
};

const GOAL_CALORIE_ADJUST: Record<FitnessGoal, number> = {
  weight_loss: -500,
  weight_gain: 400,
  muscle_gain: 300,
  maintain: 0,
  flexibility: 0,
};

const GOAL_PROTEIN_FACTOR: Record<FitnessGoal, number> = {
  weight_loss: 1.6,
  weight_gain: 1.4,
  muscle_gain: 2.0,
  maintain: 1.2,
  flexibility: 1.0,
};

export function calculateBMI(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

export function getBMICategory(bmi: number): string {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

export function calculateBMR(gender: Gender, weightKg: number, heightCm: number, age: number): number {
  if (gender === 'male') {
    return 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
  }
  return 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
}

export function calculateWellness(profile: UserProfile): WellnessResult {
  const bmi = calculateBMI(profile.weightKg, profile.heightCm);
  const bmiCategory = getBMICategory(bmi);
  const bmr = calculateBMR(profile.gender, profile.weightKg, profile.heightCm, profile.age);
  const tdee = bmr * ACTIVITY_MULTIPLIERS[profile.activityLevel];
  const dailyCalories = Math.round(tdee + GOAL_CALORIE_ADJUST[profile.fitnessGoal]);
  const dailyProteinG = Math.round(profile.weightKg * GOAL_PROTEIN_FACTOR[profile.fitnessGoal]);

  return { bmi: Math.round(bmi * 10) / 10, bmiCategory, dailyCalories, dailyProteinG };
}

export const DIET_OPTIONS: { value: DietPref; label: string }[] = [
  { value: 'veg', label: 'Vegetarian' },
  { value: 'non-veg', label: 'Non-Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'keto', label: 'Keto' },
];

export const GOAL_OPTIONS: { value: FitnessGoal; label: string }[] = [
  { value: 'weight_loss', label: 'Weight Loss' },
  { value: 'weight_gain', label: 'Weight Gain' },
  { value: 'muscle_gain', label: 'Muscle Gain' },
  { value: 'maintain', label: 'Maintain Health' },
  { value: 'flexibility', label: 'Improve Flexibility' },
];

export const WORKOUT_OPTIONS: { value: WorkoutPref; label: string }[] = [
  { value: 'gym', label: 'Gym' },
  { value: 'yoga', label: 'Yoga' },
  { value: 'cardio', label: 'Cardio' },
  { value: 'home', label: 'Home Workout' },
  { value: 'none', label: 'None' },
];

export const ACTIVITY_OPTIONS: { value: ActivityLevel; label: string }[] = [
  { value: 'sedentary', label: 'Sedentary' },
  { value: 'light', label: 'Lightly Active' },
  { value: 'moderate', label: 'Moderately Active' },
  { value: 'very_active', label: 'Very Active' },
];

export const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

export interface WellnessRecommendation {
  id: string;
  title: string;
  value: string;
  description: string;
  icon: 'calories' | 'protein' | 'water' | 'exercise' | 'nutrition';
}

export function generateWellnessRecommendations(
  profile: UserProfile,
  wellness: WellnessResult
): WellnessRecommendation[] {
  const recommendations: WellnessRecommendation[] = [];

  // Calorie target
  recommendations.push({
    id: 'calories',
    title: 'Daily Calorie Target',
    value: `${wellness.dailyCalories.toLocaleString()} kcal`,
    description: getCalorieDescription(profile.fitnessGoal, wellness.bmiCategory),
    icon: 'calories',
  });

  // Protein target
  recommendations.push({
    id: 'protein',
    title: 'Daily Protein Target',
    value: `${wellness.dailyProteinG}g`,
    description: getProteinDescription(profile.fitnessGoal),
    icon: 'protein',
  });

  // Hydration
  const waterMl = Math.round(profile.weightKg * 35);
  recommendations.push({
    id: 'water',
    title: 'Daily Hydration',
    value: `${Math.round(waterMl / 1000)}L`,
    description: `Aim for ${waterMl}ml of water daily based on your weight.`,
    icon: 'water',
  });

  // Exercise recommendation
  recommendations.push({
    id: 'exercise',
    title: 'Exercise Recommendation',
    value: getExerciseGoalValue(profile.fitnessGoal),
    description: getExerciseDescription(profile.fitnessGoal, profile.activityLevel),
    icon: 'exercise',
  });

  // Nutrition recommendation
  recommendations.push({
    id: 'nutrition',
    title: 'Nutrition Focus',
    value: getNutritionFocusValue(profile.diet, profile.fitnessGoal),
    description: getNutritionDescription(profile.diet, wellness.bmiCategory),
    icon: 'nutrition',
  });

  return recommendations;
}

function getCalorieDescription(goal: FitnessGoal, bmiCategory: string): string {
  if (bmiCategory === 'Underweight') {
    return 'Caloric surplus to support healthy weight gain. Focus on nutrient-dense foods.';
  }
  if (bmiCategory === 'Overweight' || bmiCategory === 'Obese') {
    return 'Moderate deficit to support sustainable weight loss. Prioritize whole foods.';
  }
  if (goal === 'muscle_gain') {
    return 'Slight surplus to fuel muscle growth and recovery.';
  }
  if (goal === 'weight_loss') {
    return 'Caloric deficit to support fat loss while preserving muscle.';
  }
  return 'Balanced intake to maintain your current healthy weight.';
}

function getProteinDescription(goal: FitnessGoal): string {
  if (goal === 'muscle_gain') {
    return 'Higher protein to support muscle protein synthesis and recovery.';
  }
  if (goal === 'weight_loss') {
    return 'Increased protein helps preserve muscle during fat loss.';
  }
  if (goal === 'weight_gain') {
    return 'Adequate protein to support lean mass gains.';
  }
  return 'Moderate protein for general health and maintenance.';
}

function getExerciseGoalValue(goal: FitnessGoal): string {
  const goalMap: Record<FitnessGoal, string> = {
    weight_loss: 'Cardio Focus',
    weight_gain: 'Strength Training',
    muscle_gain: 'Hypertrophy Training',
    maintain: 'Balanced Routine',
    flexibility: 'Stretching & Yoga',
  };
  return goalMap[goal];
}

function getExerciseDescription(goal: FitnessGoal, activity: ActivityLevel): string {
  const base = activity === 'sedentary'
    ? 'Start with 20-30 min sessions, 3x/week.'
    : activity === 'light'
      ? 'Aim for 30-45 min sessions, 3-4x/week.'
      : activity === 'moderate'
        ? 'Target 45-60 min sessions, 4-5x/week.'
        : 'Maintain 60+ min sessions, 5-6x/week.';

  const goalTip: Record<FitnessGoal, string> = {
    weight_loss: 'Include HIIT and steady-state cardio.',
    weight_gain: 'Focus on compound lifts and progressive overload.',
    muscle_gain: 'Emphasize hypertrophy rep ranges (8-12).',
    maintain: 'Mix cardio, strength, and flexibility work.',
    flexibility: 'Prioritize dynamic and static stretching routines.',
  };

  return `${base} ${goalTip[goal]}`;
}

function getNutritionFocusValue(diet: DietPref, goal: FitnessGoal): string {
  if (diet === 'vegan') return 'Plant-Based Complete';
  if (diet === 'keto') return 'Low-Carb High-Fat';
  if (diet === 'veg') return 'Vegetarian Balanced';
  if (goal === 'weight_loss') return 'Whole Foods Focus';
  if (goal === 'muscle_gain') return 'High-Protein Meals';
  return 'Balanced Nutrition';
}

function getNutritionDescription(diet: DietPref, bmiCategory: string): string {
  if (diet === 'vegan') {
    return 'Ensure B12, iron, and complete proteins from plant sources.';
  }
  if (diet === 'keto') {
    return 'Keep carbs under 50g, focus on healthy fats and moderate protein.';
  }
  if (diet === 'veg') {
    return 'Combine protein sources for complete amino acid profiles.';
  }
  if (bmiCategory === 'Underweight') {
    return 'Include calorie-dense nutritious foods like nuts, seeds, and healthy oils.';
  }
  if (bmiCategory === 'Overweight' || bmiCategory === 'Obese') {
    return 'Focus on fiber-rich foods, lean proteins, and portion control.';
  }
  return 'Eat a variety of whole foods across all food groups.';
}

export interface NutritionInsight {
  id: string;
  title: string;
  foods: string[];
  tip: string;
  icon: 'protein' | 'iron' | 'calcium' | 'fiber' | 'hydration';
}

export function generateNutritionInsights(
  profile: UserProfile | null,
  bmiCategory: string
): NutritionInsight[] {
  const insights: NutritionInsight[] = [];
  if (!profile) return insights;

  const isVegOrVegan = profile.diet === 'veg' || profile.diet === 'vegan';
  const isPlantBased = profile.diet === 'vegan';
  const isWeightLoss = profile.fitnessGoal === 'weight_loss';
  const isMuscleGain = profile.fitnessGoal === 'muscle_gain';
  const isWeightGain = profile.fitnessGoal === 'weight_gain';
  const isUnderweight = bmiCategory === 'Underweight';
  const isOverweight = bmiCategory === 'Overweight' || bmiCategory === 'Obese';

  // Protein suggestions
  const proteinFoods = isPlantBased
    ? ['lentils', 'chickpeas', 'tofu', 'tempeh', 'quinoa', 'hemp seeds', 'chia seeds']
    : isVegOrVegan
      ? ['eggs', 'greek yogurt', 'cottage cheese', 'lentils', 'beans', 'paneer']
      : isWeightLoss
        ? ['chicken breast', 'white fish', 'egg whites', 'lean beef', 'tuna']
        : ['chicken', 'salmon', 'eggs', 'beef', 'tuna', 'greek yogurt'];

  insights.push({
    id: 'protein',
    title: isMuscleGain || isWeightGain ? 'Protein for Growth' : 'Protein Sources',
    foods: proteinFoods.slice(0, 5),
    tip: isMuscleGain
      ? 'Aim for 1.6-2g protein per kg body weight to support muscle growth.'
      : isVegOrVegan
        ? 'Combine different plant proteins for complete amino acid profiles.'
        : 'Spread protein intake throughout the day for optimal absorption.',
    icon: 'protein',
  });

  // Iron suggestions
  const ironFoods = isPlantBased
    ? ['spinach', 'lentils', 'tofu', 'pumpkin seeds', 'dark chocolate', 'kidney beans']
    : isVegOrVegan
      ? ['spinach', 'fortified cereals', 'lentils', 'tofu', 'beans', 'dark chocolate']
      : ['lean beef', 'spinach', 'lentils', 'sardines', 'turkey', 'fortified cereals'];

  insights.push({
    id: 'iron',
    title: 'Iron-Rich Foods',
    foods: ironFoods.slice(0, 5),
    tip: isVegOrVegan
      ? 'Pair plant iron sources with vitamin C (citrus, bell peppers) to boost absorption.'
      : 'Iron supports energy levels and oxygen transport in your body.',
    icon: 'iron',
  });

  // Calcium suggestions
  const calciumFoods = isPlantBased
    ? ['fortified plant milk', 'tofu', 'kale', 'bok choy', 'fortified orange juice', 'almonds']
    : isVegOrVegan
      ? ['yogurt', 'milk', 'cheese', 'sardines', 'kale', 'fortified cereals']
      : ['milk', 'yogurt', 'cheese', 'sardines', 'kale', 'fortified cereals'];

  insights.push({
    id: 'calcium',
    title: 'Calcium Sources',
    foods: calciumFoods.slice(0, 5),
    tip: 'Calcium supports bone health and muscle function.',
    icon: 'calcium',
  });

  // Fiber suggestions
  const fiberFoods = isOverweight || isWeightLoss
    ? ['broccoli', 'black beans', 'raspberries', 'oats', 'chia seeds', 'apples']
    : ['oats', 'black beans', 'lentils', 'avocado', 'apples', 'broccoli'];

  insights.push({
    id: 'fiber',
    title: isOverweight ? 'Fiber for Satiety' : 'High-Fiber Foods',
    foods: fiberFoods.slice(0, 5),
    tip: isOverweight
      ? 'Fiber helps you feel full longer and supports healthy digestion.'
      : isUnderweight
        ? 'Balance fiber with sufficient calories for your weight goals.'
        : 'Aim for 25-35g of fiber daily for digestive health.',
    icon: 'fiber',
  });

  // Hydration
  const hydrationMl = Math.round(profile.weightKg * 35);
  insights.push({
    id: 'hydration',
    title: 'Hydration',
    foods: ['water', 'herbal tea', 'cucumber', 'watermelon', 'oranges'],
    tip: `Aim for ${hydrationMl}ml daily. Increase by 300-500ml on exercise days.`,
    icon: 'hydration',
  });

  return insights;
}

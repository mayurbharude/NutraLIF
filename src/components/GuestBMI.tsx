import { useState, useMemo } from 'react';
import { Scale, Flame, Beef, Activity, Target } from 'lucide-react';
import { calculateBMI, getBMICategory, calculateBMR, GENDER_OPTIONS, ACTIVITY_OPTIONS, type Gender, type ActivityLevel } from '../utils/wellness';

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very_active: 1.725,
};

const inputClass =
  'w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 text-sm outline-none focus:border-teal-400 dark:focus:border-teal-500 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40 transition-all';

const selectClass =
  'w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-200 text-sm outline-none focus:border-teal-400 dark:focus:border-teal-500 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40 transition-all appearance-none cursor-pointer';

function bmiColor(category: string) {
  switch (category) {
    case 'Underweight': return 'text-amber-500';
    case 'Normal': return 'text-emerald-500';
    case 'Overweight': return 'text-amber-500';
    case 'Obese': return 'text-red-500';
    default: return 'text-slate-500';
  }
}

function bmiBg(category: string) {
  switch (category) {
    case 'Underweight': return 'bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-700';
    case 'Normal': return 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-700';
    case 'Overweight': return 'bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-700';
    case 'Obese': return 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-700';
    default: return 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700';
  }
}

export default function GuestBMI() {
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [activity, setActivity] = useState<ActivityLevel>('moderate');

  const valid = age && Number(age) > 0 && height && Number(height) > 0 && weight && Number(weight) > 0;

  const results = useMemo(() => {
    if (!valid) return null;
    const bmi = calculateBMI(Number(weight), Number(height));
    const bmiCategory = getBMICategory(bmi);
    const bmr = calculateBMR(gender, Number(weight), Number(height), Number(age));
    const tdee = bmr * ACTIVITY_MULTIPLIERS[activity];
    const dailyCalories = Math.round(tdee);
    const dailyProtein = Math.round(Number(weight) * 1.2);

    return {
      bmi: Math.round(bmi * 10) / 10,
      bmiCategory,
      dailyCalories,
      dailyProtein,
    };
  }, [valid, weight, height, gender, age, activity]);

  return (
    <main className="flex-1 flex flex-col px-4 sm:px-6 py-8">
      <div className="max-w-2xl mx-auto w-full">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 dark:text-slate-50 mb-2">
            BMI Calculator
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Calculate your Body Mass Index and get personalized wellness estimates.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm p-6 mb-6">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Age</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="25"
                min={1}
                max={120}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className={selectClass}
              >
                {GENDER_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Height (cm)</label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="170"
                min={50}
                max={300}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Weight (kg)</label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="65"
                min={10}
                max={500}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Activity Level</label>
            <select
              value={activity}
              onChange={(e) => setActivity(e.target.value as ActivityLevel)}
              className={selectClass}
            >
              {ACTIVITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>

        {results && (
          <div className="space-y-4">
            {/* BMI hero card */}
            <div className={`rounded-2xl border p-6 ${bmiBg(results.bmiCategory)}`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <Scale className="w-5 h-5 text-slate-400" />
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Body Mass Index</span>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${bmiColor(results.bmiCategory)} bg-white/60 dark:bg-slate-800/60`}>
                  {results.bmiCategory}
                </span>
              </div>
              <div className="flex items-end gap-2">
                <span className={`text-5xl font-bold ${bmiColor(results.bmiCategory)}`}>{results.bmi}</span>
                <span className="text-sm text-slate-400 dark:text-slate-500 mb-2">kg/m²</span>
              </div>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Flame className="w-4 h-4 text-orange-400" />
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Daily Calories</span>
                </div>
                <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{results.dailyCalories}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500">kcal / day</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Beef className="w-4 h-4 text-rose-400" />
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Daily Protein</span>
                </div>
                <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{results.dailyProtein}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500">grams / day</p>
              </div>
            </div>

            <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
              Estimates based on your inputs. Sign up for personalized recommendations.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

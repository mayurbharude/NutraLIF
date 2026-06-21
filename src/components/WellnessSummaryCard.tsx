import { Scale, Flame, Beef, Target, Activity } from 'lucide-react';
import type { UserProfile, WellnessResult } from '../utils/wellness';
import { GOAL_OPTIONS, ACTIVITY_OPTIONS } from '../utils/wellness';

interface WellnessSummaryCardProps {
  profile: UserProfile;
  wellness: WellnessResult;
}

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
    case 'Underweight': return 'bg-amber-50 dark:bg-amber-900/30 border-amber-100 dark:border-amber-800/50';
    case 'Normal': return 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-100 dark:border-emerald-800/50';
    case 'Overweight': return 'bg-amber-50 dark:bg-amber-900/30 border-amber-100 dark:border-amber-800/50';
    case 'Obese': return 'bg-red-50 dark:bg-red-900/30 border-red-100 dark:border-red-800/50';
    default: return 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700';
  }
}

export default function WellnessSummaryCard({ profile, wellness }: WellnessSummaryCardProps) {
  const goalLabel = GOAL_OPTIONS.find((o) => o.value === profile.fitnessGoal)?.label ?? profile.fitnessGoal;
  const activityLabel = ACTIVITY_OPTIONS.find((o) => o.value === profile.activityLevel)?.label ?? profile.activityLevel;

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-4 py-12 sm:py-16">
      <div className="w-full max-w-xl">
        {/* Greeting */}
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-50 mb-2">
            Welcome, {profile.name.split(' ')[0]}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Here's your personalized wellness overview.</p>
        </div>

        {/* BMI hero card */}
        <div className={`rounded-2xl border p-6 mb-4 ${bmiBg(wellness.bmiCategory)}`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <Scale className="w-5 h-5 text-slate-400" />
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Body Mass Index</span>
            </div>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${bmiColor(wellness.bmiCategory)} bg-white/60 dark:bg-slate-800/60`}>
              {wellness.bmiCategory}
            </span>
          </div>
          <div className="flex items-end gap-2">
            <span className={`text-5xl font-bold ${bmiColor(wellness.bmiCategory)}`}>{wellness.bmi}</span>
            <span className="text-sm text-slate-400 dark:text-slate-500 mb-2">kg/m²</span>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Flame className="w-4 h-4 text-orange-400" />
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Daily Calories</span>
            </div>
            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{wellness.dailyCalories}</p>
            <p className="text-xs text-slate-400 dark:text-slate-500">kcal / day</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Beef className="w-4 h-4 text-rose-400" />
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Daily Protein</span>
            </div>
            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{wellness.dailyProteinG}</p>
            <p className="text-xs text-slate-400 dark:text-slate-500">grams / day</p>
          </div>
        </div>

        {/* Goal & Activity */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-teal-400" />
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Goal</span>
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{goalLabel}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Activity</span>
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{activityLabel}</p>
          </div>
        </div>
      </div>
    </main>
  );
}

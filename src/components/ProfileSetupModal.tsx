import { useState, useEffect } from 'react';
import { X, CircleUser as UserCircle, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { UserProfile, DietPref, FitnessGoal, WorkoutPref, ActivityLevel, Gender } from '../utils/wellness';
import { DIET_OPTIONS, GOAL_OPTIONS, WORKOUT_OPTIONS, ACTIVITY_OPTIONS, GENDER_OPTIONS } from '../utils/wellness';

interface ProfileSetupModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (profile: UserProfile) => void;
  defaultName: string;
  defaultEmail: string;
}

const inputClass =
  'w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 text-sm outline-none focus:border-teal-400 dark:focus:border-teal-500 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40 transition-all';

const selectClass =
  'w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-200 text-sm outline-none focus:border-teal-400 dark:focus:border-teal-500 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40 transition-all appearance-none cursor-pointer';

const chipClass = (active: boolean) =>
  `px-3.5 py-2 rounded-lg text-sm font-medium border transition-all duration-200 cursor-pointer ${
    active
      ? 'bg-teal-50 dark:bg-teal-900/40 border-teal-300 dark:border-teal-600 text-teal-600 dark:text-teal-400'
      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-500'
  }`;

export default function ProfileSetupModal({ open, onClose, onSubmit, defaultName, defaultEmail }: ProfileSetupModalProps) {
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState(defaultName);
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [country, setCountry] = useState('');
  const [diet, setDiet] = useState<DietPref>('non-veg');
  const [goal, setGoal] = useState<FitnessGoal>('maintain');
  const [workout, setWorkout] = useState<WorkoutPref>('none');
  const [activity, setActivity] = useState<ActivityLevel>('moderate');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName(defaultName);
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
    }
  }, [open, defaultName]);

  if (!open) return null;

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 200);
  };

  const handleSubmit = async () => {
    if (!age || !height || !weight) return;
    setLoading(true);
    setError('');

    const profile: UserProfile = {
      name,
      email: defaultEmail,
      age: Number(age),
      gender,
      heightCm: Number(height),
      weightKg: Number(weight),
      country,
      diet,
      fitnessGoal: goal,
      workout,
      activityLevel: activity,
    };

    const { error: upsertError } = await supabase.from('profiles').upsert({
      id: (await supabase.auth.getUser()).data.user?.id,
      name: profile.name,
      email: profile.email,
      age: profile.age,
      gender: profile.gender,
      height_cm: profile.heightCm,
      weight_kg: profile.weightKg,
      country: profile.country,
      diet: profile.diet,
      fitness_goal: profile.fitnessGoal,
      workout: profile.workout,
      activity_level: profile.activityLevel,
    });

    setLoading(false);
    if (upsertError) {
      setError(upsertError.message);
      return;
    }

    onSubmit(profile);
  };

  const valid = age && Number(age) > 0 && height && Number(height) > 0 && weight && Number(weight) > 0;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-start justify-center p-4 pt-8 sm:pt-16 overflow-y-auto transition-all duration-200 ${visible ? 'opacity-100' : 'opacity-0'}`}
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div className={`absolute inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-sm transition-opacity duration-200 ${visible ? 'opacity-100' : 'opacity-0'}`} />
      <div className={`relative z-10 w-full max-w-lg my-4 transition-all duration-200 ${visible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl shadow-slate-300/30 dark:shadow-slate-950/50 border border-slate-200 dark:border-slate-700 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 pt-6 pb-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-900/40 flex items-center justify-center">
                <UserCircle className="w-5 h-5 text-teal-500" />
              </div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Set up your profile</h2>
            </div>
            <button
              onClick={handleClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="px-6 pb-5 text-sm text-slate-500 dark:text-slate-400">Help us personalize your wellness recommendations.</p>

          {/* Form */}
          <div className="px-6 pb-6 flex flex-col gap-5">
            {/* Name */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Full name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </div>

            {/* Age / Gender / Height / Weight row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Age</label>
                <input type="number" value={age} onChange={(e) => setAge(e.target.value)} placeholder="25" min={1} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Gender</label>
                <select value={gender} onChange={(e) => setGender(e.target.value as Gender)} className={selectClass}>
                  {GENDER_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Height (cm)</label>
                <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="170" min={1} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Weight (kg)</label>
                <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="65" min={1} className={inputClass} />
              </div>
            </div>

            {/* Country */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Country</label>
              <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="United States" className={inputClass} />
            </div>

            {/* Diet preference */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Diet preference</label>
              <div className="flex flex-wrap gap-2">
                {DIET_OPTIONS.map((o) => (
                  <button key={o.value} onClick={() => setDiet(o.value)} className={chipClass(diet === o.value)}>{o.label}</button>
                ))}
              </div>
            </div>

            {/* Fitness goal */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Fitness goal</label>
              <div className="flex flex-wrap gap-2">
                {GOAL_OPTIONS.map((o) => (
                  <button key={o.value} onClick={() => setGoal(o.value)} className={chipClass(goal === o.value)}>{o.label}</button>
                ))}
              </div>
            </div>

            {/* Workout preference */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Workout preference</label>
              <div className="flex flex-wrap gap-2">
                {WORKOUT_OPTIONS.map((o) => (
                  <button key={o.value} onClick={() => setWorkout(o.value)} className={chipClass(workout === o.value)}>{o.label}</button>
                ))}
              </div>
            </div>

            {/* Activity level */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Activity level</label>
              <div className="flex flex-wrap gap-2">
                {ACTIVITY_OPTIONS.map((o) => (
                  <button key={o.value} onClick={() => setActivity(o.value)} className={chipClass(activity === o.value)}>{o.label}</button>
                ))}
              </div>
            </div>

            {error && <p className="text-xs text-red-500 dark:text-red-400 leading-relaxed">{error}</p>}

            <button
              disabled={!valid || loading}
              onClick={handleSubmit}
              className={`w-full py-3 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                valid && !loading
                  ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-200 dark:shadow-teal-900/40 hover:opacity-90 active:scale-[0.98]'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Complete Setup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

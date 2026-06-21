import { useState, useEffect } from 'react';
import { X, Pencil, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { UserProfile, DietPref, FitnessGoal, WorkoutPref, ActivityLevel, Gender } from '../utils/wellness';
import { DIET_OPTIONS, GOAL_OPTIONS, WORKOUT_OPTIONS, ACTIVITY_OPTIONS, GENDER_OPTIONS } from '../utils/wellness';

interface ProfileEditModalProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSave: (profile: UserProfile) => void;
  onLogout: () => void;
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

export default function ProfileEditModal({ open, onClose, profile, onSave, onLogout }: ProfileEditModalProps) {
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(String(profile.age));
  const [gender, setGender] = useState<Gender>(profile.gender);
  const [height, setHeight] = useState(String(profile.heightCm));
  const [weight, setWeight] = useState(String(profile.weightKg));
  const [country, setCountry] = useState(profile.country);
  const [diet, setDiet] = useState<DietPref>(profile.diet);
  const [goal, setGoal] = useState<FitnessGoal>(profile.fitnessGoal);
  const [workout, setWorkout] = useState<WorkoutPref>(profile.workout);
  const [activity, setActivity] = useState<ActivityLevel>(profile.activityLevel);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName(profile.name);
      setAge(String(profile.age));
      setGender(profile.gender);
      setHeight(String(profile.heightCm));
      setWeight(String(profile.weightKg));
      setCountry(profile.country);
      setDiet(profile.diet);
      setGoal(profile.fitnessGoal);
      setWorkout(profile.workout);
      setActivity(profile.activityLevel);
      setError('');
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
    }
  }, [open, profile]);

  if (!open) return null;

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 200);
  };

  const handleSave = async () => {
    if (!age || !height || !weight) return;
    setLoading(true);
    setError('');

    const updated: UserProfile = {
      ...profile,
      name,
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

    const { error: updateError } = await supabase.from('profiles').update({
      name: updated.name,
      age: updated.age,
      gender: updated.gender,
      height_cm: updated.heightCm,
      weight_kg: updated.weightKg,
      country: updated.country,
      diet: updated.diet,
      fitness_goal: updated.fitnessGoal,
      workout: updated.workout,
      activity_level: updated.activityLevel,
    }).eq('id', (await supabase.auth.getUser()).data.user?.id);

    setLoading(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }

    onSave(updated);
    handleClose();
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
                <Pencil className="w-5 h-5 text-teal-500" />
              </div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Edit profile</h2>
            </div>
            <button
              onClick={handleClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Form */}
          <div className="px-6 pb-6 pt-4 flex flex-col gap-5">
            {/* Email (read-only) */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Email</label>
              <input type="email" value={profile.email} readOnly className={`${inputClass} opacity-60 cursor-not-allowed`} />
            </div>

            {/* Name */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Full name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </div>

            {/* Age / Gender / Height / Weight */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Age</label>
                <input type="number" value={age} onChange={(e) => setAge(e.target.value)} min={1} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Gender</label>
                <select value={gender} onChange={(e) => setGender(e.target.value as Gender)} className={selectClass}>
                  {GENDER_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Height (cm)</label>
                <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} min={1} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Weight (kg)</label>
                <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} min={1} className={inputClass} />
              </div>
            </div>

            {/* Country */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Country</label>
              <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} className={inputClass} />
            </div>

            {/* Diet */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Diet preference</label>
              <div className="flex flex-wrap gap-2">
                {DIET_OPTIONS.map((o) => (
                  <button key={o.value} onClick={() => setDiet(o.value)} className={chipClass(diet === o.value)}>{o.label}</button>
                ))}
              </div>
            </div>

            {/* Goal */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Fitness goal</label>
              <div className="flex flex-wrap gap-2">
                {GOAL_OPTIONS.map((o) => (
                  <button key={o.value} onClick={() => setGoal(o.value)} className={chipClass(goal === o.value)}>{o.label}</button>
                ))}
              </div>
            </div>

            {/* Workout */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Workout preference</label>
              <div className="flex flex-wrap gap-2">
                {WORKOUT_OPTIONS.map((o) => (
                  <button key={o.value} onClick={() => setWorkout(o.value)} className={chipClass(workout === o.value)}>{o.label}</button>
                ))}
              </div>
            </div>

            {/* Activity */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Activity level</label>
              <div className="flex flex-wrap gap-2">
                {ACTIVITY_OPTIONS.map((o) => (
                  <button key={o.value} onClick={() => setActivity(o.value)} className={chipClass(activity === o.value)}>{o.label}</button>
                ))}
              </div>
            </div>

            {error && <p className="text-xs text-red-500 dark:text-red-400 leading-relaxed">{error}</p>}

            <div className="flex flex-col gap-2 pt-1">
              <button
                disabled={!valid || loading}
                onClick={handleSave}
                className={`w-full py-3 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                  valid && !loading
                    ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-200 dark:shadow-teal-900/40 hover:opacity-90 active:scale-[0.98]'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                }`}
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Changes
              </button>
              <button
                onClick={() => { handleClose(); onLogout(); }}
                className="w-full py-3 rounded-xl text-sm font-medium text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

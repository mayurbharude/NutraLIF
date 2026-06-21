import { useState, useEffect, useMemo } from 'react';
import { supabase } from './lib/supabase';
import Navbar from './components/Navbar';
import ChatHero from './components/ChatHero';
import NutritionSearch from './components/NutritionSearch';
import ExerciseSearch from './components/ExerciseSearch';
import AuthModal, { type AuthView } from './components/AuthModal';
import ProfileSetupModal from './components/ProfileSetupModal';
import ProfileEditModal from './components/ProfileEditModal';
import GuestBMI from './components/GuestBMI';
import { type UserProfile, type WellnessResult, calculateWellness } from './utils/wellness';

type NavTab = 'chat' | 'nutrition' | 'exercise' | 'bmi';

function dbRowToProfile(row: Record<string, unknown>): UserProfile {
  return {
    name: (row.name as string) ?? '',
    email: (row.email as string) ?? '',
    age: (row.age as number) ?? 0,
    gender: (row.gender as UserProfile['gender']) ?? 'other',
    heightCm: (row.height_cm as number) ?? 0,
    weightKg: Number(row.weight_kg ?? 0),
    country: (row.country as string) ?? '',
    diet: (row.diet as UserProfile['diet']) ?? 'non-veg',
    fitnessGoal: (row.fitness_goal as UserProfile['fitnessGoal']) ?? 'maintain',
    workout: (row.workout as UserProfile['workout']) ?? 'none',
    activityLevel: (row.activity_level as UserProfile['activityLevel']) ?? 'moderate',
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('chat');
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Auth state
  const [authView, setAuthView] = useState<AuthView>(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');

  // Profile state
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileSetupOpen, setProfileSetupOpen] = useState(false);
  const [profileEditOpen, setProfileEditOpen] = useState(false);

  // Wellness calculation
  const wellness: WellnessResult | null = useMemo(() => {
    if (!profile) return null;
    return calculateWellness(profile);
  }, [profile]);

  // Theme
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Load profile from Supabase
  const loadProfile = async (userId: string, email: string | undefined, metaName: string | undefined) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (data) {
      const p = dbRowToProfile(data);
      setProfile(p);
      setUserName(p.name);
      setUserEmail(p.email);
    } else {
      setProfile(null);
      setUserName(metaName || email?.split('@')[0] || '');
      setUserEmail(email || '');
      setProfileSetupOpen(true);
    }
  };

  // Session persistence
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setLoggedIn(true);
        setUserName(session.user.user_metadata?.name || session.user.email?.split('@')[0] || '');
        setUserEmail(session.user.email || '');
        loadProfile(session.user.id, session.user.email, session.user.user_metadata?.name);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        if (session?.user) {
          setLoggedIn(true);
          setUserName(session.user.user_metadata?.name || session.user.email?.split('@')[0] || '');
          setUserEmail(session.user.email || '');
          await loadProfile(session.user.id, session.user.email, session.user.user_metadata?.name);
        } else {
          setLoggedIn(false);
          setProfile(null);
          setUserName('');
          setUserEmail('');
        }
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleAuthSuccess = () => {};

  const handleProfileSubmit = (p: UserProfile) => {
    setProfile(p);
    setProfileSetupOpen(false);
  };

  const handleProfileSave = (p: UserProfile) => {
    setProfile(p);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setProfileEditOpen(false);
  };

  const renderSection = () => {
    // Logged-in users shouldn't see BMI page (it's in their Health Snapshot)
    if (loggedIn && activeTab === 'bmi') {
      return <ChatHero loggedIn={loggedIn} profile={profile} />;
    }
    if (activeTab === 'chat') {
      return <ChatHero loggedIn={loggedIn} profile={profile} />;
    }
    if (activeTab === 'nutrition') {
      return <NutritionSearch profile={profile} />;
    }
    if (activeTab === 'exercise') {
      return <ExerciseSearch profile={profile} />;
    }
    if (activeTab === 'bmi') {
      return <GuestBMI />;
    }
    return <ChatHero loggedIn={loggedIn} profile={profile} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-teal-50/30 to-cyan-50/20 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-colors duration-300">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        onAuthOpen={setAuthView}
        loggedIn={loggedIn}
        bmiValue={wellness?.bmi}
        onProfileOpen={() => setProfileEditOpen(true)}
      />
      <div className="flex-1 flex flex-col">
        {renderSection()}
      </div>

      <AuthModal
        view={authView}
        onClose={() => setAuthView(null)}
        onSwitch={setAuthView}
        onAuthSuccess={handleAuthSuccess}
      />

      <ProfileSetupModal
        open={profileSetupOpen}
        onClose={() => setProfileSetupOpen(false)}
        onSubmit={handleProfileSubmit}
        defaultName={userName}
        defaultEmail={userEmail}
      />

      {profile && (
        <ProfileEditModal
          open={profileEditOpen}
          onClose={() => setProfileEditOpen(false)}
          profile={profile}
          onSave={handleProfileSave}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

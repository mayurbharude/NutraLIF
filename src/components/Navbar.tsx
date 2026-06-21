import { useState } from 'react';
import { Heart, Sun, Moon, Menu, X, Scale, CircleUser as UserCircle } from 'lucide-react';
import { Leaf } from 'lucide-react';
import type { AuthView } from './AuthModal';

type NavTab = 'chat' | 'nutrition' | 'exercise' | 'bmi';

interface NavbarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  darkMode: boolean;
  onToggleDark: () => void;
  onAuthOpen: (view: AuthView) => void;
  loggedIn: boolean;
  bmiValue?: number;
  onProfileOpen: () => void;
}

const guestNavLinks: { id: NavTab; label: string }[] = [
  { id: 'chat', label: 'Home' },
  { id: 'nutrition', label: 'Nutrition' },
  { id: 'exercise', label: 'Exercise' },
  { id: 'bmi', label: 'BMI' },
];

const loggedInNavLinks: { id: NavTab; label: string }[] = [
  { id: 'chat', label: 'Home' },
  { id: 'nutrition', label: 'Nutrition' },
  { id: 'exercise', label: 'Exercise' },
];

function bmiBadgeColor(bmi: number) {
  if (bmi < 18.5) return 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-700';
  if (bmi < 25) return 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-700';
  if (bmi < 30) return 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-700';
  return 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-red-200 dark:border-red-700';
}

export default function Navbar({ activeTab, onTabChange, darkMode, onToggleDark, onAuthOpen, loggedIn, bmiValue, onProfileOpen }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navLinks = loggedIn ? loggedInNavLinks : guestNavLinks;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-teal-100/60 dark:border-slate-700/60 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center shadow-md shadow-teal-200 dark:shadow-teal-900/40">
              <Leaf className="h-6 w-6 text-green-400" />
            </div>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-[15px] tracking-tight">
              Nutra<span className="text-teal-500">LIF</span>
            </span>
          </div>

          {/* Center nav — desktop */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => onTabChange(link.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === link.id
                    ? 'bg-teal-50 dark:bg-teal-900/40 text-teal-600 dark:text-teal-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {loggedIn ? (
              <>
                {/* BMI badge — desktop */}
                {bmiValue !== undefined && (
                  <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold ${bmiBadgeColor(bmiValue)}`}>
                    <Scale className="w-3.5 h-3.5" />
                    BMI: {bmiValue}
                  </div>
                )}
                {/* Profile button — desktop */}
                <button
                  onClick={onProfileOpen}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200"
                >
                  <UserCircle className="w-4 h-4" />
                  Profile
                </button>
              </>
            ) : (
              /* Auth buttons — desktop */
              <div className="hidden sm:flex items-center gap-2">
                <button
                  onClick={() => onAuthOpen('login')}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200"
                >
                  Login
                </button>
                <button
                  onClick={() => onAuthOpen('signup')}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-sm shadow-teal-200 dark:shadow-teal-900/40 hover:opacity-90 active:scale-[0.98] transition-all duration-200"
                >
                  Sign up
                </button>
              </div>
            )}

            <button
              onClick={onToggleDark}
              aria-label="Toggle dark mode"
              className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200"
            >
              {darkMode ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
            </button>

            {/* Mobile menu button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200"
              aria-label="Open menu"
            >
              {menuOpen ? <X className="w-[18px] h-[18px]" /> : <Menu className="w-[18px] h-[18px]" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-teal-100/60 dark:border-slate-700/60 bg-white dark:bg-slate-900 px-4 py-3 flex flex-col gap-1 transition-all duration-200">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => { onTabChange(link.id); setMenuOpen(false); }}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === link.id
                  ? 'bg-teal-50 dark:bg-teal-900/40 text-teal-600 dark:text-teal-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60'
              }`}
            >
              {link.label}
            </button>
          ))}
          <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 mt-1">
            {loggedIn ? (
              <>
                {bmiValue !== undefined && (
                  <div className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold ${bmiBadgeColor(bmiValue)}`}>
                    <Scale className="w-3.5 h-3.5" />
                    BMI: {bmiValue}
                  </div>
                )}
                <button
                  onClick={() => { onProfileOpen(); setMenuOpen(false); }}
                  className="flex-1 py-2.5 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-1.5"
                >
                  <UserCircle className="w-4 h-4" />
                  Profile
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => { onAuthOpen('login'); setMenuOpen(false); }}
                  className="flex-1 py-2.5 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  Login
                </button>
                <button
                  onClick={() => { onAuthOpen('signup'); setMenuOpen(false); }}
                  className="flex-1 py-2.5 rounded-lg text-sm font-medium bg-gradient-to-r from-teal-500 to-cyan-500 text-white hover:opacity-90 active:scale-[0.98] transition-all"
                >
                  Sign up
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

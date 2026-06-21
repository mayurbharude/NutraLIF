import { useState, useEffect } from 'react';
import { X, Mail, Lock, User, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

export type AuthView = 'login' | 'signup' | 'forgot' | null;

interface AuthModalProps {
  view: AuthView;
  onClose: () => void;
  onSwitch: (view: AuthView) => void;
  onAuthSuccess: () => void;
}

const inputClass =
  'w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 text-sm outline-none focus:border-teal-400 dark:focus:border-teal-500 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40 transition-all';

function LoginContent({ onClose, onSwitch, onAuthSuccess }: { onClose: () => void; onSwitch: (v: AuthView) => void; onAuthSuccess: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) return;
    setLoading(true);
    setError('');
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    onAuthSuccess();
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl shadow-slate-300/30 dark:shadow-slate-950/50 border border-slate-200 dark:border-slate-700 overflow-hidden">
      <div className="flex items-center justify-between px-6 pt-6 pb-2">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Welcome back</h2>
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <p className="px-6 pb-4 text-sm text-slate-500 dark:text-slate-400">Sign in to continue your wellness journey.</p>

      <div className="px-6 pb-6 flex flex-col gap-4">
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className={inputClass} />
        </div>

        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className={inputClass} onKeyDown={(e) => { if (e.key === 'Enter') handleLogin(); }} />
        </div>

        {error && <p className="text-xs text-red-500 dark:text-red-400 leading-relaxed">{error}</p>}

        <div className="flex justify-end">
          <button onClick={() => onSwitch('forgot')} className="text-xs text-teal-500 hover:text-teal-600 dark:text-teal-400 dark:hover:text-teal-300 font-medium transition-colors">
            Forgot password?
          </button>
        </div>

        <button
          disabled={!email.trim() || !password.trim() || loading}
          onClick={handleLogin}
          className={`w-full py-3 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
            email.trim() && password.trim() && !loading
              ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-200 dark:shadow-teal-900/40 hover:opacity-90 active:scale-[0.98]'
              : 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
          }`}
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Login
        </button>

        <p className="text-center text-sm text-slate-500 dark:text-slate-400">
          Don't have an account?{' '}
          <button onClick={() => onSwitch('signup')} className="text-teal-500 hover:text-teal-600 dark:text-teal-400 dark:hover:text-teal-300 font-medium transition-colors">
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
}

function SignupContent({ onClose, onSwitch, onAuthSuccess }: { onClose: () => void; onSwitch: (v: AuthView) => void; onAuthSuccess: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const valid = name.trim() && email.trim() && password.trim().length >= 6;

  const handleSignup = async () => {
    if (!valid) return;
    setLoading(true);
    setError('');
    const { error: authError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { name: name.trim() },
      },
    });
    setLoading(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    onAuthSuccess();
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl shadow-slate-300/30 dark:shadow-slate-950/50 border border-slate-200 dark:border-slate-700 overflow-hidden">
      <div className="flex items-center justify-between px-6 pt-6 pb-2">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Create your account</h2>
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <p className="px-6 pb-4 text-sm text-slate-500 dark:text-slate-400">Start your wellness journey with VitaraAI.</p>

      <div className="px-6 pb-6 flex flex-col gap-4">
        <div className="relative">
          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className={inputClass} />
        </div>

        <div>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className={inputClass} />
          </div>
          <p className="mt-1.5 ml-1 text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
            Please use a real email address. It will help you recover your account if you forget your password.
          </p>
        </div>

        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6 characters)" className={inputClass} onKeyDown={(e) => { if (e.key === 'Enter') handleSignup(); }} />
        </div>

        {error && <p className="text-xs text-red-500 dark:text-red-400 leading-relaxed">{error}</p>}

        <button
          disabled={!valid || loading}
          onClick={handleSignup}
          className={`w-full py-3 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
            valid && !loading
              ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-200 dark:shadow-teal-900/40 hover:opacity-90 active:scale-[0.98]'
              : 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
          }`}
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Create Account
        </button>

        <p className="text-center text-sm text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <button onClick={() => onSwitch('login')} className="text-teal-500 hover:text-teal-600 dark:text-teal-400 dark:hover:text-teal-300 font-medium transition-colors">
            Login
          </button>
        </p>
      </div>
    </div>
  );
}

function ForgotContent({ onClose, onSwitch }: { onClose: () => void; onSwitch: (v: AuthView) => void }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleReset = async () => {
    if (!email.trim()) return;
    setLoading(true);
    setError('');
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}`,
    });
    setLoading(false);
    if (resetError) {
      setError(resetError.message);
      return;
    }
    setSent(true);
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl shadow-slate-300/30 dark:shadow-slate-950/50 border border-slate-200 dark:border-slate-700 overflow-hidden">
      <div className="flex items-center justify-between px-6 pt-6 pb-2">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Reset password</h2>
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <p className="px-6 pb-4 text-sm text-slate-500 dark:text-slate-400">Enter your email and we'll send you a reset link.</p>

      <div className="px-6 pb-6 flex flex-col gap-4">
        {sent ? (
          <div className="text-center py-4">
            <div className="w-12 h-12 rounded-full bg-teal-50 dark:bg-teal-900/40 flex items-center justify-center mx-auto mb-3">
              <Mail className="w-6 h-6 text-teal-500" />
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200 font-medium mb-1">Check your inbox</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">We sent a password reset link to {email}</p>
          </div>
        ) : (
          <>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className={inputClass} onKeyDown={(e) => { if (e.key === 'Enter') handleReset(); }} />
            </div>

            {error && <p className="text-xs text-red-500 dark:text-red-400 leading-relaxed">{error}</p>}

            <button
              disabled={!email.trim() || loading}
              onClick={handleReset}
              className={`w-full py-3 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                email.trim() && !loading
                  ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-200 dark:shadow-teal-900/40 hover:opacity-90 active:scale-[0.98]'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Send Reset Link
            </button>
          </>
        )}

        <p className="text-center text-sm text-slate-500 dark:text-slate-400">
          Remember your password?{' '}
          <button onClick={() => onSwitch('login')} className="text-teal-500 hover:text-teal-600 dark:text-teal-400 dark:hover:text-teal-300 font-medium transition-colors">
            Login
          </button>
        </p>
      </div>
    </div>
  );
}

export default function AuthModal({ view, onClose, onSwitch, onAuthSuccess }: AuthModalProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (view) {
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
    }
  }, [view]);

  if (!view) return null;

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 200);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-200 ${visible ? 'opacity-100' : 'opacity-0'}`}
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div className={`absolute inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-sm transition-opacity duration-200 ${visible ? 'opacity-100' : 'opacity-0'}`} />
      <div className={`relative z-10 w-full max-w-md transition-all duration-200 ${visible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
        {view === 'login' && <LoginContent onClose={handleClose} onSwitch={onSwitch} onAuthSuccess={() => { onAuthSuccess(); handleClose(); }} />}
        {view === 'signup' && <SignupContent onClose={handleClose} onSwitch={onSwitch} onAuthSuccess={() => { onAuthSuccess(); handleClose(); }} />}
        {view === 'forgot' && <ForgotContent onClose={handleClose} onSwitch={onSwitch} />}
      </div>
    </div>
  );
}

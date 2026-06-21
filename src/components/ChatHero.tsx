import { useState, useEffect, useRef, useMemo } from 'react';
import { Send, Sparkles, Salad, Dumbbell, Scale, ArrowUp, Loader2, Bot, User, Flame, Beef, Target, Activity } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { sendToGemini, type ChatMessage } from '../lib/gemini';
import { buildExerciseContextForAI } from '../lib/exercise';
import type { UserProfile, WellnessResult } from '../utils/wellness';
import { GOAL_OPTIONS, ACTIVITY_OPTIONS, calculateWellness } from '../utils/wellness';

interface ChatHeroProps {
  loggedIn: boolean;
  profile: UserProfile | null;
}

const suggestions = [
  {
    icon: Sparkles,
    title: 'Daily wellness tip',
    prompt: 'Give me a wellness habit I can start today',
    color: 'text-teal-500',
    bg: 'bg-teal-50 dark:bg-teal-900/30',
    border: 'border-teal-100 dark:border-teal-800/50',
  },
  {
    icon: Salad,
    title: 'Healthy meal idea',
    prompt: 'Suggest a balanced meal for lunch',
    color: 'text-emerald-500',
    bg: 'bg-emerald-50 dark:bg-emerald-900/30',
    border: 'border-emerald-100 dark:border-emerald-800/50',
  },
  {
    icon: Dumbbell,
    title: 'Quick workout',
    prompt: 'Give me a 10-minute home workout',
    color: 'text-cyan-500',
    bg: 'bg-cyan-50 dark:bg-cyan-900/30',
    border: 'border-cyan-100 dark:border-cyan-800/50',
  },
  {
    icon: Scale,
    title: 'Weight & BMI',
    prompt: 'What does my BMI mean for my health?',
    color: 'text-blue-500',
    bg: 'bg-blue-50 dark:bg-blue-900/30',
    border: 'border-blue-100 dark:border-blue-800/50',
  },
];

function buildProfileContext(profile: UserProfile | null): string {
  if (!profile) return '';
  const goal = GOAL_OPTIONS.find((o) => o.value === profile.fitnessGoal)?.label || profile.fitnessGoal;
  const activity = ACTIVITY_OPTIONS.find((o) => o.value === profile.activityLevel)?.label || profile.activityLevel;
  const exerciseCtx = buildExerciseContextForAI({
    fitnessGoal: profile.fitnessGoal,
    workout: profile.workout,
    activityLevel: profile.activityLevel,
  });
  return `Name: ${profile.name}, Age: ${profile.age}, Gender: ${profile.gender}, Height: ${profile.heightCm}cm, Weight: ${profile.weightKg}kg, Diet: ${profile.diet}, Goal: ${goal}, Activity: ${activity}, Workout: ${profile.workout}. ${exerciseCtx}`;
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
    case 'Underweight': return 'bg-amber-50 dark:bg-amber-900/30';
    case 'Normal': return 'bg-emerald-50 dark:bg-emerald-900/30';
    case 'Overweight': return 'bg-amber-50 dark:bg-amber-900/30';
    case 'Obese': return 'bg-red-50 dark:bg-red-900/30';
    default: return 'bg-slate-50 dark:bg-slate-800';
  }
}

interface DisplayMessage {
  role: 'user' | 'model';
  text: string;
  id: string;
}

function HealthSnapshot({ profile, wellness }: { profile: UserProfile; wellness: WellnessResult }) {
  const goalLabel = GOAL_OPTIONS.find((o) => o.value === profile.fitnessGoal)?.label ?? profile.fitnessGoal;
  const activityLabel = ACTIVITY_OPTIONS.find((o) => o.value === profile.activityLevel)?.label ?? profile.activityLevel;

  return (
    <div className="w-full max-w-2xl mx-auto mb-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-4 h-4 text-teal-500" />
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Health Snapshot</span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          <div className={`rounded-lg p-2.5 ${bmiBg(wellness.bmiCategory)}`}>
            <div className="flex items-center gap-1 mb-1">
              <Scale className="w-3 h-3 text-slate-400" />
              <span className="text-[10px] text-slate-500 dark:text-slate-400">BMI</span>
            </div>
            <p className={`text-sm font-bold ${bmiColor(wellness.bmiCategory)}`}>{wellness.bmi}</p>
            <p className="text-[10px] text-slate-400">{wellness.bmiCategory}</p>
          </div>
          <div className="rounded-lg bg-orange-50 dark:bg-orange-900/20 p-2.5">
            <div className="flex items-center gap-1 mb-1">
              <Flame className="w-3 h-3 text-orange-400" />
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Calories</span>
            </div>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{wellness.dailyCalories}</p>
            <p className="text-[10px] text-slate-400">kcal/day</p>
          </div>
          <div className="rounded-lg bg-rose-50 dark:bg-rose-900/20 p-2.5">
            <div className="flex items-center gap-1 mb-1">
              <Beef className="w-3 h-3 text-rose-400" />
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Protein</span>
            </div>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{wellness.dailyProteinG}g</p>
            <p className="text-[10px] text-slate-400">daily</p>
          </div>
          <div className="rounded-lg bg-teal-50 dark:bg-teal-900/20 p-2.5">
            <div className="flex items-center gap-1 mb-1">
              <Target className="w-3 h-3 text-teal-400" />
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Goal</span>
            </div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">{goalLabel}</p>
          </div>
          <div className="rounded-lg bg-cyan-50 dark:bg-cyan-900/20 p-2.5">
            <div className="flex items-center gap-1 mb-1">
              <Activity className="w-3 h-3 text-cyan-400" />
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Activity</span>
            </div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">{activityLabel}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ChatHero({ loggedIn, profile }: ChatHeroProps) {
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [typingText, setTypingText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Wellness calculation for logged-in users
  const wellness = useMemo<WellnessResult | null>(() => {
    if (!profile || !profile.heightCm || !profile.weightKg || !profile.age) return null;
    return calculateWellness(profile);
  }, [profile]);

  // Load chat history from Supabase if logged in
  useEffect(() => {
    if (!loggedIn) {
      setMessages([]);
      return;
    }
    const loadHistory = async () => {
      const { data } = await supabase
        .from('chat_messages')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(100);
      if (data && data.length > 0) {
        setMessages(data.map((row) => ({
          role: row.role as 'user' | 'model',
          text: row.text,
          id: row.id,
        })));
        setShowWelcome(false);
      }
    };
    loadHistory();
  }, [loggedIn]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingText]);

  const saveMessage = async (role: 'user' | 'model', text: string): Promise<string> => {
    if (!loggedIn) return crypto.randomUUID();
    const { data } = await supabase
      .from('chat_messages')
      .insert({ user_id: (await supabase.auth.getUser()).data.user?.id, role, text })
      .select('id')
      .maybeSingle();
    return data?.id || crypto.randomUUID();
  };

  const simulateTyping = (text: string): Promise<void> => {
    return new Promise((resolve) => {
      setIsTyping(true);
      setTypingText('');
      let i = 0;
      const speed = 12;
      const interval = setInterval(() => {
        if (i < text.length) {
          setTypingText(text.slice(0, i + 1));
          i++;
        } else {
          clearInterval(interval);
          setIsTyping(false);
          setTypingText('');
          resolve();
        }
      }, speed);
    });
  };

  const handleSend = async (text?: string) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;

    setInput('');
    setShowWelcome(false);

    const userMsg: DisplayMessage = { role: 'user', text: msg, id: crypto.randomUUID() };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    // Save user message
    const userId = await saveMessage('user', msg);

    try {
      const geminiMessages: ChatMessage[] = messages.map((m) => ({
        role: m.role,
        text: m.text,
      }));
      geminiMessages.push({ role: 'user', text: msg });

      const profileContext = buildProfileContext(profile);
      const response = await sendToGemini(geminiMessages, profileContext);

      // Typing effect
      await simulateTyping(response);

      const modelId = await saveMessage('model', response);
      setMessages((prev) => [...prev, { role: 'model', text: response, id: modelId }]);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      const modelId = await saveMessage('model', `Sorry, I couldn't process that. ${errorMsg}`);
      setMessages((prev) => [...prev, { role: 'model', text: `Sorry, I couldn't process that. ${errorMsg}`, id: modelId }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestion = (prompt: string) => {
    handleSend(prompt);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Welcome screen
  if (showWelcome && messages.length === 0) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
        {/* Health Snapshot for logged-in users */}
        {profile && wellness && <HealthSnapshot profile={profile} wellness={wellness} />}

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-900/40 border border-teal-100 dark:border-teal-800/60 text-teal-600 dark:text-teal-400 text-xs font-medium mb-6 transition-colors duration-300">
          <Sparkles className="w-3 h-3" />
          AI-powered wellness guidance
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-center text-slate-800 dark:text-slate-50 leading-tight max-w-2xl mb-4 transition-colors duration-300">
          Your personal{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-cyan-500">
            health companion
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-500 dark:text-slate-400 text-center max-w-md mb-10 leading-relaxed transition-colors duration-300">
          Ask anything about nutrition, fitness, sleep, or general wellness — get personalized guidance in seconds.
        </p>

        <div className="w-full max-w-2xl mb-8">
          <div className="relative flex items-end gap-3 rounded-2xl border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-lg shadow-slate-100 dark:shadow-slate-900/40 p-4">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me about your health, nutrition, or fitness goals..."
              rows={3}
              className="flex-1 resize-none bg-transparent text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 text-sm sm:text-base outline-none leading-relaxed"
            />
            <button
              disabled={!input.trim()}
              onClick={() => handleSend()}
              aria-label="Send"
              className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
                input.trim()
                  ? 'bg-gradient-to-br from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-200 dark:shadow-teal-900/50 hover:opacity-90 active:scale-95'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-3 mb-10">
          {suggestions.map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.title}
                onClick={() => handleSuggestion(s.prompt)}
                className={`flex items-start gap-3 p-4 rounded-xl border ${s.bg} ${s.border} text-left hover:scale-[1.02] active:scale-[0.99] transition-transform duration-200 group`}
              >
                <div className={`mt-0.5 ${s.color} flex-shrink-0`}>
                  <Icon className="w-[18px] h-[18px]" />
                </div>
                <div>
                  <p className={`text-sm font-semibold ${s.color} mb-0.5`}>{s.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">{s.prompt}</p>
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-400 dark:text-slate-500 text-center transition-colors duration-300">
          AI wellness guidance — not medical advice.
        </p>
      </main>
    );
  }

  // Chat view
  return (
    <main className="flex-1 flex flex-col h-full">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-2xl mx-auto space-y-4">
          {messages.map((m) => (
            <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'model' && (
                <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center shadow-sm">
                  <Bot className="w-4 h-4 text-white" />
                </div>
              )}
              <div
                className={`max-w-[80%] sm:max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-br-md'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-bl-md shadow-sm'
                }`}
              >
                {m.text}
              </div>
              {m.role === 'user' && (
                <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                  <User className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                </div>
              )}
            </div>
          ))}

          {/* Typing indicator / streaming text */}
          {(loading || isTyping) && (
            <div className="flex gap-3 justify-start">
              <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center shadow-sm">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="max-w-[80%] sm:max-w-[70%] rounded-2xl rounded-bl-md px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                {isTyping && typingText ? (
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
                    {typingText}
                    <span className="inline-block w-1.5 h-4 bg-teal-500 ml-0.5 animate-pulse rounded-sm" />
                  </p>
                ) : (
                  <div className="flex items-center gap-1.5 py-1">
                    <div className="w-2 h-2 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                )}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input bar */}
      <div className="border-t border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-4 sm:px-6 py-3">
        <div className="max-w-2xl mx-auto flex items-end gap-3">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about nutrition, fitness, sleep..."
            rows={1}
            className="flex-1 resize-none bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 outline-none border border-slate-200 dark:border-slate-600 focus:border-teal-400 dark:focus:border-teal-500 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40 transition-all"
          />
          <button
            disabled={!input.trim() || loading}
            onClick={() => handleSend()}
            aria-label="Send"
            className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
              input.trim() && !loading
                ? 'bg-gradient-to-br from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-200 dark:shadow-teal-900/50 hover:opacity-90 active:scale-95'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
            }`}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowUp className="w-4 h-4" />}
          </button>
        </div>
        <p className="text-center text-[10px] text-slate-400 dark:text-slate-500 mt-2">
          AI wellness guidance — not medical advice.
        </p>
      </div>
    </main>
  );
}

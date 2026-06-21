import { Video as LucideIcon } from 'lucide-react';

interface PlaceholderSectionProps {
  icon: LucideIcon;
  title: string;
  description: string;
  color: string;
  bgColor: string;
}

export default function PlaceholderSection({ icon: Icon, title, description, color, bgColor }: PlaceholderSectionProps) {
  return (
    <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center">
      <div className={`w-16 h-16 rounded-2xl ${bgColor} flex items-center justify-center mb-6 shadow-sm`}>
        <Icon className={`w-8 h-8 ${color}`} />
      </div>
      <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-50 mb-3 transition-colors duration-300">
        {title}
      </h2>
      <p className="text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed transition-colors duration-300">
        {description}
      </p>
      <div className="mt-8 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-400 dark:text-slate-500 transition-colors duration-300">
        Coming soon
      </div>
    </main>
  );
}

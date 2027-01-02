import { Clock, Home, User } from 'lucide-react';

export type NavTab = 'home' | 'history' | 'profile';

interface BottomNavProps {
  active: NavTab;
  onChange: (tab: NavTab) => void;
}

const ITEMS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'history', label: 'Rides', icon: Clock },
  { id: 'profile', label: 'Account', icon: User },
];

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="grid shrink-0 grid-cols-3 border-t border-slate-200/80 bg-white px-4 pb-2 pt-2"
    >
      {ITEMS.map(({ id, label, icon: Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`flex flex-col items-center gap-0.5 py-1 text-[10.5px] font-semibold transition-colors ${
              isActive ? 'text-[#141920]' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}

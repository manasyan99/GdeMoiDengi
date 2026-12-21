import React from 'react';
import { Home, Calendar, AlarmClock, BarChart3, Menu, type LucideIcon } from 'lucide-react';

export type ActiveTab = 'dashboard' | 'calendar' | 'alarms' | 'stats' | 'settings';

interface NavigationProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  hasActiveAlarm?: boolean;
  lang: string;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onTabChange,
  hasActiveAlarm = false,
}) => {
  const tabs: { id: ActiveTab; label: string; icon: LucideIcon }[] = [
    { id: 'dashboard', label: 'Табель', icon: Home },
    { id: 'calendar', label: 'Календарь', icon: Calendar },
    { id: 'alarms', label: 'Будильник', icon: AlarmClock },
    { id: 'stats', label: 'Статистика', icon: BarChart3 },
    { id: 'settings', label: 'Ещё', icon: Menu },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#4B42E0] border-t border-white/15 shadow-[0_-6px_24px_rgba(25,20,110,0.3)] pb-safe">
      <div className="max-w-lg mx-auto flex items-center justify-around px-1 pt-1.5 pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => {
                if (navigator.vibrate) navigator.vibrate(10);
                onTabChange(tab.id);
              }}
              className={`relative flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-all active:scale-90 ${
                isActive ? 'text-[#FACC15]' : 'text-white/80 hover:text-white'
              }`}
            >
              <div className="relative">
                <Icon size={21} strokeWidth={isActive ? 2.5 : 1.9} />
                {tab.id === 'alarms' && hasActiveAlarm && !isActive && (
                  <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-[#FACC15] border border-[#4B42E0]" />
                )}
              </div>
              <span className={`text-[10px] mt-1 tracking-tight leading-none ${isActive ? 'font-extrabold' : 'font-medium'}`}>
                {tab.label}
              </span>
              {isActive && (
                <span className="mt-1 w-5 h-0.5 rounded-full bg-[#FACC15]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

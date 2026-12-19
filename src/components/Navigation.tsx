import React from 'react';
import { Calendar, BarChart3, FileSpreadsheet, Settings, Clock } from 'lucide-react';
import { t } from '../i18n/languages';

export type ActiveTab = 'dashboard' | 'calendar' | 'stats' | 'reports' | 'settings';

interface NavigationProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  lang: string;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange, lang }) => {
  const tabs = [
    { id: 'dashboard' as ActiveTab, label: t('tabDashboard', lang), icon: Clock },
    { id: 'calendar' as ActiveTab, label: t('tabCalendar', lang), icon: Calendar },
    { id: 'stats' as ActiveTab, label: t('tabStats', lang), icon: BarChart3 },
    { id: 'reports' as ActiveTab, label: t('tabReports', lang), icon: FileSpreadsheet },
    { id: 'settings' as ActiveTab, label: t('tabSettings', lang), icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#090d16]/95 backdrop-blur-xl border-t border-slate-800/80 px-2 py-1.5 pb-safe max-w-lg mx-auto">
      <div className="flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                if (navigator.vibrate) navigator.vibrate(10);
                onTabChange(tab.id);
              }}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all duration-200 active:scale-95 ${
                isActive
                  ? 'text-emerald-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className={`p-1.5 rounded-xl transition-all ${
                isActive ? 'bg-emerald-500/15 text-emerald-400 shadow-sm shadow-emerald-500/10' : ''
              }`}>
                <Icon size={20} strokeWidth={isActive ? 2.4 : 1.8} />
              </div>
              <span className="text-[11px] mt-0.5 tracking-tight font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

import React from 'react';
import { Library, Flame, Activity } from 'lucide-react';

export type TabType = 'biblioteca' | 'extracciones' | 'comparativa';

interface BottomNavProps {
  activeTab: TabType;
  onChangeTab: (tab: TabType) => void;
  coffeeCount: number;
  brewCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  coffeeCount,
  brewCount,
}) => {
  const tabs = [
    {
      id: 'biblioteca' as TabType,
      label: 'Biblioteca',
      icon: Library,
      badge: coffeeCount > 0 ? coffeeCount : undefined,
    },
    {
      id: 'extracciones' as TabType,
      label: 'Preparaciones',
      icon: Flame,
      badge: brewCount > 0 ? brewCount : undefined,
    },
    {
      id: 'comparativa' as TabType,
      label: 'Comparativa',
      icon: Activity,
    },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-md border-t border-[#E9E3D8] pb-safe shadow-lg">
      <div className="max-w-md mx-auto grid grid-cols-3 h-16 px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 transition-all relative select-none active:scale-95 ${
                isActive ? 'text-[#261710]' : 'text-[#8A7970] hover:text-[#5C4D44]'
              }`}
            >
              <div className="relative">
                <div
                  className={`w-9 h-7 rounded-xl flex items-center justify-center transition-colors ${
                    isActive ? 'bg-[#F0E6D8]' : 'bg-transparent'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 transition-transform ${
                      isActive ? 'text-[#C57D3E] scale-105' : 'text-[#8A7970]'
                    }`}
                  />
                </div>
                {tab.badge !== undefined && (
                  <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#261710] text-[#FBF9F5] text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] tracking-tight leading-none ${
                  isActive ? 'font-bold text-[#261710]' : 'font-medium text-[#8A7970]'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

import React from 'react';
import { ReceiptText, PieChart, User, Sparkles, Compass } from 'lucide-react';
import { AppNavTab } from '../types';

export type NavTab = AppNavTab;

interface BottomNavProps {
  activeTab: AppNavTab;
  onChangeTab: (tab: AppNavTab) => void;
  futureCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChangeTab, futureCount }) => {
  const tabs: {
    id: AppNavTab;
    label: string;
    icon: React.ElementType;
    badge?: number;
  }[] = [
    { id: 'transactions', label: 'صورتحساب', icon: ReceiptText },
    {
      id: 'future',
      label: 'آینده',
      icon: Compass,
      badge: futureCount !== undefined && futureCount > 0 ? futureCount : undefined,
    },
    { id: 'home', label: 'دایره ثروت', icon: PieChart },
    { id: 'coach', label: 'هوش مالی', icon: Sparkles },
    { id: 'profile', label: 'پروفایل', icon: User },
  ];

  const activeIdx = Math.max(0, tabs.findIndex(t => t.id === activeTab));

  return (
    <nav
      className="fixed left-0 right-0 z-40 px-[14px] pointer-events-none select-none flex justify-center"
      style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}
    >
      {/* کپسول شناور شیشه ضخیم یکپارچه مطابق استاندارد رسمی ABARFIT / ABARCORE */}
      <div
        dir="rtl"
        className="pointer-events-auto relative h-[62px] rounded-full py-[5px] px-[6px] flex items-center"
        style={{
          width: 'min(calc(100vw - 28px), 392px)',
          background: 'rgba(14, 18, 28, 0.86)',
          backdropFilter: 'blur(34px) saturate(200%)',
          WebkitBackdropFilter: 'blur(34px) saturate(200%)',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          boxShadow: '0 18px 44px rgba(0, 0, 0, 0.62), inset 0 1px 1px rgba(255, 255, 255, 0.24)',
        }}
      >
        {/* حباب لغزان فوری (0ms Instant Nav Glide) با جهت RTL */}
        <div
          className="absolute top-[5px] bottom-[5px] rounded-full pointer-events-none"
          style={{
            width: `calc((100% - 12px) / ${tabs.length})`,
            right: `calc(6px + ${activeIdx} * ((100% - 12px) / ${tabs.length}))`,
            background: 'linear-gradient(180deg, rgba(16, 185, 129, 0.24), rgba(16, 185, 129, 0.10))',
            border: '1.15px solid rgba(16, 185, 129, 0.52)',
            boxShadow: '0 0 18px rgba(16, 185, 129, 0.24), inset 0 1px 1px rgba(255, 255, 255, 0.35)',
            transition: 'right 0.3s cubic-bezier(0.22, 1.24, 0.36, 1)',
          }}
        />

        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className="relative z-10 flex-1 h-full rounded-full flex flex-col items-center justify-center gap-0.5 outline-none cursor-pointer lg-squish min-w-0"
            >
              <div className="relative flex items-center justify-center">
                <Icon
                  className="w-[20px] h-[20px]"
                  style={{
                    color: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.62)',
                    transform: isActive ? 'scale(1.12)' : 'scale(1)',
                    transition: 'transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.2s ease',
                  }}
                />
                {tab.badge !== undefined && (
                  <span className="absolute -top-1.5 -left-2.5 px-1 min-w-[14px] h-[14px] rounded-full bg-amber-400 text-slate-950 text-[8px] font-black flex items-center justify-center">
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </span>
                )}
              </div>
              <span
                className="text-[10.5px] leading-none truncate max-w-full mt-0.5"
                style={{
                  color: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.62)',
                  fontWeight: isActive ? 800 : 600,
                }}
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

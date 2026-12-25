import React from 'react';
import { UserAccount } from '../types';
import { ShieldCheck, Wifi, Sparkles, User, Bell } from 'lucide-react';

interface NavbarProps {
  user: UserAccount;
  onOpenAuth: () => void;
  onOpenCoach: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, onOpenAuth, onOpenCoach }) => {
  return (
    <header className="sticky top-0 z-40 px-4 py-3 bg-[#0a0f1d]/75 backdrop-blur-2xl border-b border-white/10 shadow-lg shadow-black/20">
      <div className="max-w-md mx-auto flex items-center justify-between">
        
        {/* برند و عنوان ابارول */}
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-400 via-indigo-500 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/30 flex items-center justify-center">
              <div className="w-full h-full bg-[#0a0f1d]/90 rounded-[14px] flex items-center justify-center backdrop-blur-md">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-indigo-200 to-pink-300 font-black text-sm tracking-tighter">
                  ABAR
                </span>
              </div>
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#0a0f1d] animate-pulse" />
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-extrabold text-white tracking-wide">
                ابارول مالی
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-medium">
                نسخه پرو
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate max-w-[170px]">
              {user.name}
            </p>
          </div>
        </div>

        {/* دکمه‌های عملیات */}
        <div className="flex items-center gap-2">
          
          {/* دکمه ارتقایافته و نئونی کوچ هوش مالی ابارول */}
          <button
            onClick={onOpenCoach}
            className="group relative flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 via-orange-500/25 to-pink-500/20 text-amber-200 border border-amber-400/40 text-xs font-bold hover:border-amber-300 transition-all duration-300 active:scale-95 shadow-[0_0_15px_rgba(245,158,11,0.25)] hover:shadow-[0_0_22px_rgba(245,158,11,0.45)] backdrop-blur-md"
            title="ورود به سامانه کوچ و هوش مالی با ۳۰ ابزار تحلیلی"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400"></span>
            </span>
            <Sparkles className="w-3.5 h-3.5 text-amber-300 group-hover:rotate-12 transition-transform duration-300" />
            <span className="text-[11px] sm:text-xs tracking-tight">کوچ هوش مالی</span>
            <span className="hidden sm:inline-block px-1.5 py-0.2 text-[9px] font-black rounded-md bg-amber-400/20 text-amber-300 border border-amber-400/30">
              ۳۰ ابزار
            </span>
          </button>

          {/* دکمه پروفایل کاربری ابارول */}
          <button
            onClick={onOpenAuth}
            className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 hover:border-white/25 flex items-center justify-center text-slate-200 transition-all active:scale-95 hover:bg-white/10 relative"
            title="حساب کاربری ابارول"
          >
            <User className="w-4 h-4 text-sky-300" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-400 rounded-full" />
          </button>

        </div>

      </div>
    </header>
  );
};

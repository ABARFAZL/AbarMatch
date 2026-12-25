import React, { useState, useEffect } from 'react';
import {
  Share,
  Download,
  Check,
  ChevronLeft,
  X,
  Globe,
  MoreHorizontal,
  Sparkles,
  Smartphone,
  ExternalLink,
} from 'lucide-react';

/* =========================================================================
   لوگوهای رسمی و وکتور ۳بعدی و دقیق پلتفرم‌ها هماهنگ با ابرول و اکوسیستم
   ========================================================================= */

export function AppleLogo({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 170 170" fill="currentColor" className={className} aria-label="Apple Logo">
      <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.7-3.04-7.58-7.74-11.64-14.1-5.66-8.8-9.87-18.49-12.63-29.08-2.76-10.59-4.14-20.73-4.14-30.43 0-14.65 3.84-26.69 11.52-36.11 7.68-9.42 17.26-14.22 28.74-14.4 5.33 0 10.74 1.34 16.24 4.02 5.5 2.68 9.38 4.07 11.64 4.17 2.05-.1 6.07-1.54 12.06-4.32 5.99-2.78 11.2-4.04 15.63-3.78 12.74.8 22.84 5.37 30.29 13.72-11.08 6.74-16.51 16.03-16.29 27.87.23 9.4 3.86 17.18 10.88 23.34 7.02 6.16 15.34 9.68 24.97 10.56-2.17 6.73-4.94 13.3-8.31 19.72zM119.22 33.64c0-7.39 2.66-14.15 7.97-20.28 5.31-6.13 11.83-10.22 19.56-12.26.82 7.82-1.63 15.02-7.35 21.6-5.72 6.58-12.44 10.35-20.18 11.3-.23-.12-.23-.24 0-.36z" />
    </svg>
  );
}

export function AndroidLogo({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-label="Android Logo">
      <path d="M6 18c0 .55.45 1 1 1h1v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h2v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h1c.55 0 1-.45 1-1V8H6v10zM3.5 8C2.67 8 2 8.67 2 9.5v6c0 .83.67 1.5 1.5 1.5S5 16.33 5 15.5v-6C5 8.67 4.33 8 3.5 8zm17 0c-.83 0-1.5.67-1.5 1.5v6c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-6c0-.83-.67-1.5-1.5-1.5zm-4.97-5.84l1.3-1.3c.2-.2.2-.51 0-.71-.2-.2-.51-.2-.71 0l-1.48 1.48C13.85 1.23 12.95 1 12 1c-.96 0-1.86.23-2.66.63L7.85.15c-.2-.2-.51-.2-.71 0-.2.2-.2.51 0 .71l1.31 1.31C6.97 3.26 6 5.01 6 7h12c0-1.99-.97-3.75-2.47-4.84zM10 5H9V4h1v1zm5 0h-1V4h1v1z" />
    </svg>
  );
}

export function WindowsLogo({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-label="Windows Logo">
      <path d="M0 0h11.377v11.372H0zm12.623 0H24v11.372H12.623zM0 12.623h11.377V24H0zm12.623 0H24V24H12.623z" />
    </svg>
  );
}

export function LinuxLogo({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-label="Linux Logo">
      <path d="M12.002 0c-3.13 0-4.672 2.37-4.672 5.093 0 .848.204 1.87.493 2.825-.328.326-.774.832-1.096 1.344-.694 1.107-.978 2.228-.978 3.02 0 .52.126.975.352 1.353-.615.86-1.025 1.83-1.025 2.834 0 2.454 2.502 4.444 6.926 4.444 4.425 0 6.927-1.99 6.927-4.444 0-1.004-.41-1.974-1.025-2.834.226-.378.352-.833.352-1.353 0-.792-.284-1.913-.978-3.02-.322-.512-.768-1.018-1.096-1.344.29-.955.494-1.977.494-2.825C16.674 2.37 15.132 0 12.002 0z" />
      <path fill="#F59E0B" d="M10.5 7.5c-.5 0-.9.4-.9.9s.4.9.9.9.9-.4.9-.9-.4-.9-.9-.9zm3 0c-.5 0-.9.4-.9.9s.4.9.9.9.9-.4.9-.9-.4-.9-.9-.9z" />
    </svg>
  );
}

/* =========================================================================
   پیکربندی سیستم‌عامل‌ها با جلوه‌های رنگی داینامیک و متالیک
   ========================================================================= */

export type MainPlatformType = 'ios' | 'android' | 'windows';
export type MorePlatformType = 'mac' | 'linux';
export type PlatformType = MainPlatformType | MorePlatformType;

interface PlatformConfig {
  id: PlatformType;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  brandAuraColor: string; // هاله نوری داینامیک پشت کارت
  badgeGlow: string; // درخشش و گرادیان کارت نمادین
  buttonGradient: string; // گرادیان دکمه اصلی
  iconGlow: string; // افکت درخشش لوگوی ۳بعدی
  downloadUrl: string;
  fileName: string;
  actionText: string;
}

const PLATFORMS: Record<PlatformType, PlatformConfig> = {
  ios: {
    id: 'ios',
    title: 'آیفون و آیپد (iOS)',
    icon: AppleLogo,
    brandAuraColor: 'bg-sky-400/20 shadow-[0_0_90px_rgba(56,189,248,0.35)]',
    badgeGlow: 'from-white/20 via-sky-500/15 to-blue-600/10 border-sky-400/30 text-sky-100 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_8px_25px_rgba(14,165,233,0.3)]',
    buttonGradient: 'bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 shadow-[0_4px_25px_rgba(14,165,233,0.45)]',
    iconGlow: 'drop-shadow-[0_2px_10px_rgba(255,255,255,0.4)]',
    downloadUrl: '/api/mobileconfig',
    fileName: 'AbarPool.mobileconfig',
    actionText: 'نصب با پروفایل اختصاصی (.mobileconfig)',
  },
  android: {
    id: 'android',
    title: 'اندروید (Android)',
    icon: AndroidLogo,
    brandAuraColor: 'bg-emerald-400/20 shadow-[0_0_90px_rgba(52,211,153,0.35)]',
    badgeGlow: 'from-white/20 via-emerald-500/15 to-teal-600/10 border-emerald-400/30 text-emerald-300 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_8px_25px_rgba(16,185,129,0.3)]',
    buttonGradient: 'bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 shadow-[0_4px_25px_rgba(16,185,129,0.45)]',
    iconGlow: 'drop-shadow-[0_2px_10px_rgba(52,211,153,0.6)]',
    downloadUrl: '/downloads/AbarPool.apk',
    fileName: 'AbarPool.apk',
    actionText: 'دانلود مستقیم فایل نصبی (.apk)',
  },
  windows: {
    id: 'windows',
    title: 'ویندوز (Windows)',
    icon: WindowsLogo,
    brandAuraColor: 'bg-cyan-400/20 shadow-[0_0_90px_rgba(6,182,212,0.35)]',
    badgeGlow: 'from-white/20 via-cyan-500/15 to-blue-600/10 border-cyan-400/30 text-cyan-200 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_8px_25px_rgba(6,182,212,0.3)]',
    buttonGradient: 'bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-[0_4px_25px_rgba(6,182,212,0.45)]',
    iconGlow: 'drop-shadow-[0_2px_10px_rgba(6,182,212,0.6)]',
    downloadUrl: '/downloads/AbarPool-Setup.exe',
    fileName: 'AbarPool-Setup.exe',
    actionText: 'دانلود فایل نصبی ویندوز (.exe)',
  },
  mac: {
    id: 'mac',
    title: 'مک (macOS / Apple)',
    icon: AppleLogo,
    brandAuraColor: 'bg-indigo-400/20 shadow-[0_0_90px_rgba(99,102,241,0.35)]',
    badgeGlow: 'from-white/20 via-indigo-500/15 to-purple-600/10 border-indigo-400/30 text-indigo-100 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_8px_25px_rgba(99,102,241,0.3)]',
    buttonGradient: 'bg-gradient-to-r from-indigo-500 via-blue-600 to-sky-600 hover:from-indigo-400 hover:to-sky-500 shadow-[0_4px_25px_rgba(99,102,241,0.45)]',
    iconGlow: 'drop-shadow-[0_2px_10px_rgba(255,255,255,0.4)]',
    downloadUrl: '/downloads/AbarPool-Mac.dmg',
    fileName: 'AbarPool-Mac.dmg',
    actionText: 'دانلود پکیج مک (.dmg)',
  },
  linux: {
    id: 'linux',
    title: 'لینوکس (Linux)',
    icon: LinuxLogo,
    brandAuraColor: 'bg-amber-400/20 shadow-[0_0_90px_rgba(245,158,11,0.35)]',
    badgeGlow: 'from-white/20 via-amber-500/15 to-yellow-600/10 border-amber-400/30 text-amber-300 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_8px_25px_rgba(245,158,11,0.3)]',
    buttonGradient: 'bg-gradient-to-r from-amber-500 via-orange-600 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 shadow-[0_4px_25px_rgba(245,158,11,0.45)]',
    iconGlow: 'drop-shadow-[0_2px_10px_rgba(245,158,11,0.6)]',
    downloadUrl: '/downloads/AbarPool-Linux.AppImage',
    fileName: 'AbarPool-Linux.AppImage',
    actionText: 'دانلود پکیج لینوکس (.AppImage)',
  },
};

interface PwaInstallGateProps {
  onBypass: () => void;
  deferredPrompt?: any;
}

export const PwaInstallGate: React.FC<PwaInstallGateProps> = ({ onBypass, deferredPrompt }) => {
  const [activePlatform, setActivePlatform] = useState<PlatformType>('ios');
  const [copied, setCopied] = useState(false);
  const [shareToast, setShareToast] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [canPromptInstall, setCanPromptInstall] = useState(false);

  useEffect(() => {
    // تشخیص هوشمند خودکار سیستم‌عامل کاربر
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
    const isIOS =
      /iPhone|iPad|iPod/i.test(ua) ||
      (typeof navigator !== 'undefined' && navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const isMac = /Macintosh|MacIntel|MacPPC|Mac68K/i.test(ua) && !isIOS;
    const isLinux = /Linux/i.test(ua) && !isAndroid;
    const isWindows = /Windows|Win32|Win64/i.test(ua);

    if (isIOS) {
      setActivePlatform('ios');
    } else if (isAndroid) {
      setActivePlatform('android');
    } else if (isWindows) {
      setActivePlatform('windows');
    } else if (isMac) {
      setActivePlatform('mac');
      setIsMoreOpen(true);
    } else if (isLinux) {
      setActivePlatform('linux');
      setIsMoreOpen(true);
    } else {
      setActivePlatform('ios');
    }

    if (deferredPrompt) {
      setCanPromptInstall(true);
    }
  }, [deferredPrompt]);

  const handleShareOrCopy = async () => {
    if (typeof window !== 'undefined') {
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'ابرپول (AbarPool)',
            text: 'سامانه جامع مدیریت مالی، ثروت و کارت‌های بانکی ابرپول',
            url: window.location.href,
          });
          setCopied(true);
          setShareToast(true);
          setTimeout(() => {
            setCopied(false);
            setShareToast(false);
          }, 2000);
          return;
        } catch {
          // در صورت لغو یا عدم پشتیبانی، کپی انجام می‌شود
        }
      }

      try {
        await navigator.clipboard.writeText(window.location.href);
      } catch {
        const input = document.createElement('input');
        input.value = window.location.href;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }

      setCopied(true);
      setShareToast(true);
      setTimeout(() => {
        setCopied(false);
        setShareToast(false);
      }, 2000);
    }
  };

  const handleNativePwaInstall = async () => {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          onBypass();
        }
      } catch (err) {
        console.error('PWA Prompt error:', err);
      }
    }
  };

  const current = PLATFORMS[activePlatform];
  const CurrentIcon = current.icon;
  const isMoreActive = activePlatform === 'mac' || activePlatform === 'linux';

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center p-3.5 sm:p-4 bg-black/85 backdrop-blur-2xl select-none animate-in fade-in duration-300"
      dir="rtl"
    >
      {/* ۱. هاله نوری داینامیک پشت کارت (Brand Aura Glow) هماهنگ با سیستم‌عامل */}
      <div
        className={`absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full blur-3xl pointer-events-none transition-all duration-700 opacity-60 -z-10 ${current.brandAuraColor}`}
      />

      <div className="w-full max-w-sm sm:max-w-md rounded-3xl bg-slate-900/90 border border-white/20 p-5 sm:p-6 relative text-right space-y-4 shadow-[0_30px_90px_rgba(0,0,0,0.85)] backdrop-blur-2xl transition-all duration-300">
        
        {/* هدر بالای کارت */}
        <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-100">
            <span className="p-1 rounded-lg bg-sky-500/20 text-sky-400">
              <Sparkles className="size-3.5" />
            </span>
            <span>دانلود و نصب اختصاصی اپلیکیشن</span>
          </div>

          <button
            type="button"
            onClick={onBypass}
            className="size-7 rounded-full bg-white/5 hover:bg-white/20 border border-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-all cursor-pointer active:scale-90"
            title="بستن"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* ۲. نوار تب‌های سیستم‌عامل با انیمیشن لمسی فنری و آیکون‌های وکتور */}
        <div className="flex items-center justify-between p-1 rounded-2xl bg-white/5 border border-white/10 gap-1">
          {/* تب ۱: آیفون (iOS) */}
          <button
            type="button"
            onClick={() => {
              setActivePlatform('ios');
              setIsMoreOpen(false);
            }}
            className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer active:scale-95 ${
              activePlatform === 'ios'
                ? 'bg-gradient-to-r from-sky-500/30 to-blue-500/30 text-sky-100 border border-sky-400/50 shadow-sm font-bold'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <AppleLogo className="size-3.5" />
            <span>آیفون</span>
          </button>

          {/* تب ۲: اندروید (Android) */}
          <button
            type="button"
            onClick={() => {
              setActivePlatform('android');
              setIsMoreOpen(false);
            }}
            className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer active:scale-95 ${
              activePlatform === 'android'
                ? 'bg-gradient-to-r from-emerald-500/30 to-teal-500/30 text-emerald-200 border border-emerald-400/50 shadow-sm font-bold'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <AndroidLogo className="size-3.5" />
            <span>اندروید</span>
          </button>

          {/* تب ۳: ویندوز (Windows) */}
          <button
            type="button"
            onClick={() => {
              setActivePlatform('windows');
              setIsMoreOpen(false);
            }}
            className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer active:scale-95 ${
              activePlatform === 'windows'
                ? 'bg-gradient-to-r from-cyan-500/30 to-blue-500/30 text-cyan-100 border border-cyan-400/50 shadow-sm font-bold'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <WindowsLogo className="size-3.5" />
            <span>ویندوز</span>
          </button>

          {/* تب ۴: گزینه +2 More (مک و لینوکس) */}
          <button
            type="button"
            onClick={() => {
              setIsMoreOpen(true);
              if (activePlatform !== 'mac' && activePlatform !== 'linux') {
                setActivePlatform('mac');
              }
            }}
            className={`py-1.5 px-2.5 rounded-xl text-xs font-medium flex items-center justify-center gap-1 transition-all duration-200 cursor-pointer active:scale-95 ${
              isMoreActive || isMoreOpen
                ? 'bg-gradient-to-r from-indigo-500/30 to-purple-500/30 text-indigo-100 border border-indigo-400/50 shadow-sm font-bold'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <MoreHorizontal className="size-3.5" />
            <span>بیشتر</span>
          </button>
        </div>

        {/* زیربرگه انتخاب مک یا لینوکس در صورت فعال بودن منوی بیشتر */}
        {(isMoreOpen || isMoreActive) && (
          <div className="flex items-center gap-2 p-1 bg-white/[0.04] border border-white/10 rounded-xl animate-in fade-in slide-in-from-top-1 duration-200">
            <button
              type="button"
              onClick={() => setActivePlatform('mac')}
              className={`flex-1 py-1 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer active:scale-95 ${
                activePlatform === 'mac'
                  ? 'bg-white/20 text-white font-bold border border-white/25 shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <AppleLogo className="size-3" />
              <span>مک (macOS)</span>
            </button>

            <button
              type="button"
              onClick={() => setActivePlatform('linux')}
              className={`flex-1 py-1 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer active:scale-95 ${
                activePlatform === 'linux'
                  ? 'bg-white/20 text-white font-bold border border-white/25 shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <LinuxLogo className="size-3 text-amber-300" />
              <span>لینوکس (Linux)</span>
            </button>
          </div>
        )}

        {/* ۳. محتوای پلتفرم انتخاب شده */}
        <div key={activePlatform} className="space-y-3 pt-1 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center gap-3">
            {/* باکس شیشه‌ای نماد سیستم‌عامل */}
            <div
              className={`size-11 rounded-2xl bg-gradient-to-b border flex items-center justify-center transition-all duration-300 ${current.badgeGlow}`}
            >
              <div className={`transition-transform duration-300 hover:scale-110 ${current.iconGlow}`}>
                <CurrentIcon className="size-5.5" />
              </div>
            </div>

            <div>
              <h2 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
                <span>{current.title}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-slate-300 font-normal">
                  سریع‌ترین روش نصب
                </span>
              </h2>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                بدون نیاز به فروشگاه‌ها و بدون خطر مسدودسازی یا ابطال
              </p>
            </div>
          </div>

          {/* دکمه‌های اقدام: دانلود مستقیم + اشتراک گذاری لینک */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <a
                href={current.downloadUrl}
                download={current.fileName}
                className={`flex-1 py-2.5 px-3 rounded-2xl text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-95 transition-all duration-200 cursor-pointer group ${current.buttonGradient}`}
              >
                <Download className="size-4 shrink-0 transition-transform group-hover:translate-y-0.5" />
                <span>{current.actionText}</span>
              </a>

              {/* دکمه اشتراک‌گذاری و کپی لینک */}
              <button
                type="button"
                onClick={handleShareOrCopy}
                title="اشتراک‌گذاری و کپی لینک"
                className="size-11 rounded-2xl bg-white/5 hover:bg-white/20 text-zinc-200 hover:text-white border border-white/20 flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0 active:scale-90 shadow-sm"
              >
                {copied ? (
                  <Check className="size-4.5 text-emerald-400 animate-in zoom-in-75 duration-200" />
                ) : (
                  <Share className="size-4.5" />
                )}
              </button>
            </div>

            {/* نصب مستقیم PWA اگر رویداد فعال باشد */}
            {canPromptInstall && activePlatform === 'android' && (
              <button
                type="button"
                onClick={handleNativePwaInstall}
                className="w-full py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all"
              >
                <Smartphone className="size-3.5" />
                <span>نصب فوری وب‌اپلیکیشن روی صفحه اصلی (بدون دانلود فایل)</span>
              </button>
            )}

            {shareToast && (
              <div className="text-center text-[11px] font-medium text-emerald-300 animate-in fade-in duration-200">
                ✓ لینک سامانه با موفقیت در کلیپ‌بورد کپی شد
              </div>
            )}
          </div>

          {/* راهنمای گام‌به‌گام و مصور ویژه آیفون */}
          {activePlatform === 'ios' && (
            <div className="space-y-2 pt-1 text-[11px] text-zinc-300">
              {/* روش ۱: پروفایل سریع */}
              <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/25 leading-relaxed space-y-1.5 backdrop-blur-sm">
                <div className="font-bold text-sky-300 flex items-center gap-1 text-[11.5px]">
                  <span>روش ۱ (پیشنهادی): نصب پروفایل تمام‌صفحه</span>
                </div>
                <div className="text-slate-300 space-y-1 pr-1">
                  <div>۱. روی دکمه آبی بزنید و پیام دانلود را <strong>Allow</strong> کنید.</div>
                  <div>۲. وارد <strong>Settings</strong> آیفون شده و روی <strong>Profile Downloaded</strong> در بالای صفحه بزنید.</div>
                  <div>۳. دکمه <strong>Install</strong> در گوشه بالا را بزنید تا آیکون روی صفحه اصلی بنشیند.</div>
                </div>
              </div>

              {/* روش ۲: از طریق مرورگر سافاری */}
              <div className="p-2.5 rounded-2xl bg-white/[0.03] border border-white/10 text-slate-400 space-y-1">
                <div className="font-semibold text-slate-200 text-[11px]">روش جایگزین با مرورگر Safari:</div>
                <div className="text-[10.5px] leading-relaxed">
                  دکمه اشتراک‌گذاری <span className="inline-block px-1 py-0.5 rounded bg-white/10 text-white font-mono text-[9px]">Share</span> پایین سافاری را بزنید و سپس گزینه <strong className="text-slate-200">Add to Home Screen</strong> را انتخاب کنید.
                </div>
              </div>
            </div>
          )}

          {/* راهنمای ویژه اندروید */}
          {activePlatform === 'android' && (
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 leading-relaxed space-y-1.5 backdrop-blur-sm text-[11px] text-slate-300">
              <div className="font-bold text-emerald-300 text-[11.5px]">
                نصب در ۲ مرحله ساده:
              </div>
              <div>۱. فایل نصبی <strong className="text-white">AbarPool.apk</strong> را دانلود کنید.</div>
              <div>۲. پس از دانلود، فایل را باز کرده و دکمه <strong className="text-white">نصب (Install)</strong> را بزنید.</div>
              <div className="text-[10px] text-emerald-400/80 pt-0.5">
                همچنین می‌توانید از منوی ۳ نقطه مرورگر کروم گزینه «افزودن به صفحه اصلی / نصب برنامه» را لمس کنید.
              </div>
            </div>
          )}

          {/* راهنمای ویندوز، مک و لینوکس */}
          {(activePlatform === 'windows' || activePlatform === 'mac' || activePlatform === 'linux') && (
            <div className="p-2.5 rounded-2xl bg-white/[0.04] border border-white/10 text-[11px] text-slate-300 space-y-1">
              <div className="font-semibold text-white">اجرا روی رایانه:</div>
              <div>
                فایل نصبی را دانلود و اجرا نمایید یا در مرورگر Chrome/Edge از نوار آدرس روی آیکون نصب دسکتاپ بزنید.
              </div>
            </div>
          )}
        </div>

        {/* ۴. دکمه ورود به نسخه آنلاین تحت وب */}
        <div className="pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={onBypass}
            className="w-full bg-white/5 hover:bg-white/15 text-zinc-300 hover:text-white font-medium py-2.5 px-3 rounded-2xl transition-all duration-200 flex items-center justify-center gap-2 text-xs cursor-pointer group active:scale-98 border border-white/10"
          >
            <Globe className="size-3.5 text-sky-400" />
            <span>ورود به نسخه تحت وب (بدون نیاز به نصب)</span>
            <ChevronLeft className="size-3.5 transition-transform group-hover:-translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { UserAccount, BankCard } from '../types';
import { storageService } from '../services/storage';
import { authService, AuthUserState } from '../services/supabase';
import { CardsManagementView } from './CardsManagementView';
import { AbarulAuthModal } from './AbarulAuthModal';
import {
  Bug,
  Fingerprint,
  CreditCard,
  CheckCircle2,
  ChevronLeft,
  Lock,
  Settings,
  Sparkles,
  Smartphone,
  Globe2,
  LogOut,
  RefreshCw,
  Download,
  X
} from 'lucide-react';

interface ProfileTabProps {
  user: UserAccount;
  onSaveUser: (updated: UserAccount) => void;
  onRefreshData: () => void;
  onOpenVercelGuide?: () => void;
  onOpenInstallModal?: () => void;
  onBack?: () => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  user,
  onSaveUser,
  onRefreshData,
  onOpenInstallModal,
}) => {
  const [cards, setCards] = useState<BankCard[]>(storageService.getCards());
  const [isCardsViewOpen, setIsCardsViewOpen] = useState(false);
  const [isBiometric, setIsBiometric] = useState(user.isBiometricActive ?? true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isBugOpen, setIsBugOpen] = useState(false);
  const [bugText, setBugText] = useState('');
  const [zoomAvatar, setZoomAvatar] = useState(false);

  // وضعیت‌های مربوط به اکوسیستم یکپارچه ابر
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUserState | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  // بررسی وضعیت ورود در اکوسیستم هنگام باز شدن
  useEffect(() => {
    authService.getCurrentUser().then((u) => {
      setAuthUser(u);
    });

    const { data: authListener } = authService.onAuthStateChange((u) => {
      setAuthUser(u);
    });

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const loadCards = () => {
    const list = storageService.getCards();
    setCards(list);
  };

  const handleDeleteCard = (id: string) => {
    const updated = storageService.deleteCard(id);
    setCards(updated);
  };

  const handleAddCard = (newCard: BankCard) => {
    const updated = storageService.addCard(newCard);
    setCards(updated);
  };

  const handleUpdateCardImage = (cardId: string, imageBase64: string) => {
    const updated = storageService.updateCardImage(cardId, imageBase64);
    setCards(updated);
  };

  const handleRenameCard = (cardId: string, newName: string) => {
    const updated = storageService.renameCard(cardId, newName);
    setCards(updated);
  };

  const handleToggleBiometric = () => {
    const nextVal = !isBiometric;
    setIsBiometric(nextVal);
    onSaveUser({
      ...user,
      isBiometricActive: nextVal,
    });
  };

  // انجام همگام‌سازی ابری با اکوسیستم
  const handleCloudSync = async () => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      return;
    }

    setIsSyncing(true);
    setSyncStatus('در حال همگام‌سازی با سرور اکوسیستم...');
    
    try {
      await storageService.syncWithCloud(authUser.id);
      setSyncStatus('اطلاعات با موفقیت همگام شد!');
      onRefreshData();
      setTimeout(() => setSyncStatus(null), 3000);
    } catch {
      setSyncStatus('خطا در همگام‌سازی ابری');
      setTimeout(() => setSyncStatus(null), 3000);
    } finally {
      setIsSyncing(false);
    }
  };

  // خروج از حساب
  const handleSignOut = async () => {
    localStorage.removeItem('abarpool_abarauth_session_v1');
    await authService.signOut();
    setAuthUser(null);
    setSyncStatus(null);
  };

  // ورود موفق در مودال ABARAUTH
  const handleAuthSuccess = async (loggedUser: AuthUserState) => {
    setAuthUser(loggedUser);
    onSaveUser({
      ...user,
      name: loggedUser.name || user.name,
      avatarUrl: loggedUser.avatarUrl || user.avatarUrl,
    });
    setIsSyncing(true);
    try {
      if (loggedUser.telegramId) {
        const res = await fetch(`https://abar-auth-core-bot.vercel.app/api/cloud-db?app_id=abarpool&telegram_id=${encodeURIComponent(loggedUser.telegramId)}`);
        const j = await res.json().catch(() => ({}));
        if (j.ok && j.data) {
          if (Array.isArray(j.data.assets)) storageService.saveAssets(j.data.assets);
          if (Array.isArray(j.data.debts)) storageService.saveDebts(j.data.debts);
          if (Array.isArray(j.data.transactions)) storageService.saveTransactions(j.data.transactions);
        }
      }
      await storageService.syncWithCloud(loggedUser.id);
    } catch {}
    setIsSyncing(false);
    onRefreshData();
  };

  // محاسبه مجموع موجودی کل حساب‌ها
  const totalBalanceRial = cards.reduce((acc, c) => acc + (c.balance || 0), 0);
  const totalBalanceTooman = Math.floor(totalBalanceRial / 10);

  // اگر کاربر روی دکمه کارت‌ها کلیک کرده باشد، صفحه مستقل کارت‌ها را نشان بده
  if (isCardsViewOpen) {
    return (
      <CardsManagementView
        cards={cards}
        onBack={() => {
          setIsCardsViewOpen(false);
          loadCards();
        }}
        onAddCard={handleAddCard}
        onDelete={handleDeleteCard}
        onUpdateCardImage={handleUpdateCardImage}
        onRenameCard={handleRenameCard}
        ownerName={user.name}
      />
    );
  }

  const displayName = authUser?.name || user.name || 'کاربر ABARPOOL';

  return (
    <div className="space-y-4 text-xs animate-fadeIn pb-28 select-none">

      {/* ========================================================
          ۱. کارت پروفایل یکپارچه استاندارد ABARFIT / ABARCORE
             بالا چپ: دکمه تنظیمات (چرخ‌دنده) • بالا راست: دکمه قرمز دایره‌ای گزارش باگ
             مرکز: آواتار زوم‌شونده + نام + نقش + دکمه فیروزه‌ای ABARAUTH
         ======================================================== */}
      <div
        className="rounded-[26px] px-5 pt-6 pb-5 border flex flex-col items-center justify-center text-center relative overflow-hidden shadow-xl"
        style={{
          background: 'linear-gradient(180deg, rgba(16, 185, 129, 0.14) 0%, rgba(12, 16, 28, 0.90) 100%)',
          borderColor: 'rgba(16, 185, 129, 0.34)',
          backdropFilter: 'blur(26px) saturate(190%)',
        }}
      >
        {/* بالا چپ: دکمه شیشه‌ای چرخ‌دنده تنظیمات */}
        <button
          type="button"
          onClick={() => setIsSettingsOpen(true)}
          aria-label="تنظیمات"
          className="absolute top-[14px] left-[14px] w-10 h-10 rounded-[13px] border border-white/20 bg-white/[0.08] flex items-center justify-center text-white active:scale-90 transition-transform z-10 cursor-pointer"
        >
          <Settings className="w-5 h-5" />
        </button>

        {/* بالا راست: دکمه قرمز دایره‌ای گزارش باگ */}
        <button
          type="button"
          onClick={() => setIsBugOpen(true)}
          aria-label="گزارش مشکل"
          className="absolute top-[14px] right-[14px] w-10 h-10 rounded-full border border-red-500/50 bg-red-500/15 text-red-400 flex items-center justify-center active:scale-90 transition-transform z-10 cursor-pointer shadow-[0_6px_16px_rgba(239,68,68,0.22)]"
        >
          <Bug className="w-[19px] h-[19px]" />
        </button>

        {/* آواتار دایره‌ای وسط صفحه با قابلیت بزرگ‌نمایی */}
        <button
          type="button"
          onClick={() => setZoomAvatar(true)}
          className="w-[84px] h-[84px] rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-xl active:scale-95 transition-transform overflow-hidden border border-white/30 cursor-pointer"
        >
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={displayName} className="w-full h-full rounded-full object-cover" />
          ) : (
            <div className="w-full h-full rounded-full bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-3xl font-black text-white">
              {displayName.charAt(0)}
            </div>
          )}
        </button>

        {/* نام و زیرعنوان */}
        <h2 className="mt-3 text-[19px] font-black text-white">
          {displayName}
        </h2>
        <div className="text-xs text-slate-400 mt-0.5 font-semibold">
          {authUser?.email || 'کاربر مدیریت مالی ABARPOOL'}
        </div>

        {/* دکمه شیشه‌ای حاشیه‌فیروزه‌ای مدیریت حساب در ربات ABARAUTH */}
        {authUser ? (
          <a
            href="https://t.me/AbarAuthCoreBot?start=profile"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 py-2.5 px-6 rounded-2xl border border-sky-400/50 bg-sky-400/10 text-sky-300 text-xs font-extrabold active:scale-95 transition-transform inline-flex items-center justify-center"
          >
            مدیریت حساب در ربات ABARAUTH
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(true)}
            className="mt-4 py-2.5 px-6 rounded-2xl border border-sky-400/50 bg-sky-400/10 text-sky-300 text-xs font-extrabold active:scale-95 transition-transform inline-flex items-center justify-center cursor-pointer"
          >
            مدیریت حساب در ربات ABARAUTH
          </button>
        )}
      </div>

      {/* ========================================================
          ۲. بخش کارت اتصال به حساب اکوسیستم ابر (ابارول • ابرتیک • ابارپول)
         ======================================================== */}
      <div className="glass-panel glass-card-neon rounded-3xl p-5 border-indigo-500/40 bg-gradient-to-br from-indigo-950/40 via-[#0b1020] to-purple-950/30 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-start justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-500 to-sky-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
              <Globe2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-white">حساب اکوسیستم ابر</h3>
                {authUser ? (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    متصل به سرور
                  </span>
                ) : (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                    حساب محلی / آفلاین
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-300 mt-1">
                {authUser 
                  ? `حساب فعال: ${authUser.email}` 
                  : 'ورود مشترک با خط‌کش (ابارول) و ابرتیک برای همگام‌سازی ابری'}
              </p>
            </div>
          </div>
        </div>

        {/* دکمه‌های کنترلی اکوسیستم */}
        <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-2">
          {authUser ? (
            <>
              <button
                onClick={handleCloudSync}
                disabled={isSyncing}
                className="flex-1 py-2.5 px-3 rounded-2xl bg-indigo-600/40 hover:bg-indigo-600/60 border border-indigo-400/30 text-white font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-sky-400' : ''}`} />
                <span>{isSyncing ? 'در حال سینک...' : 'همگام‌سازی ابری'}</span>
              </button>

              <button
                onClick={handleSignOut}
                className="py-2.5 px-3 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                title="خروج از حساب"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>خروج</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-600 to-purple-600 hover:from-sky-400 hover:to-indigo-500 text-white font-black text-xs shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              <Sparkles className="w-4 h-4 text-cyan-300" />
              <span>ورود یا ایجاد حساب مشترک اکوسیستم</span>
            </button>
          )}
        </div>

        {syncStatus && (
          <p className="mt-2 text-center text-[10px] text-sky-300 font-medium animate-fadeIn">
            {syncStatus}
          </p>
        )}
      </div>

      {/* ========================================================
          ۳. دکمه اختصاصی و مجزا برای لیست کارت‌ها
         ======================================================== */}
      <button
        onClick={() => setIsCardsViewOpen(true)}
        className="w-full text-right glass-panel rounded-3xl p-5 border-sky-500/30 hover:border-sky-400/50 bg-gradient-to-r from-sky-950/40 via-indigo-950/30 to-purple-950/40 transition-all duration-300 shadow-xl group relative overflow-hidden active:scale-[0.99]"
      >
        <div className="absolute top-0 right-0 w-36 h-36 bg-sky-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-400 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform">
              <CreditCard className="w-6 h-6" />
            </div>
            
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-white group-hover:text-sky-300 transition-colors">
                  کارت‌ها و حساب‌های بانکی متصل
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 font-bold border border-sky-500/30">
                  {cards.length} کارت فعال
                </span>
              </div>
              
              <p className="text-[11px] text-slate-300 mt-1">
                مشاهده طرح فیزیکی، شماره شبا، مدل حساب و کاربرد هر کارت
              </p>
              
              <div className="flex items-center gap-2 mt-2">
                <span className="text-[10px] text-slate-400">مجموع موجودی:</span>
                <span className="font-mono font-black text-emerald-400 text-xs">
                  {totalBalanceTooman.toLocaleString('fa-IR')} تومان
                </span>
              </div>
            </div>
          </div>

          <div className="w-9 h-9 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 group-hover:text-white group-hover:bg-white/10 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </div>
        </div>
      </button>

      {/* ========================================================
          ۴. خلاصه هوشمند وضعیت مالی در یک نگاه
         ======================================================== */}
      <div className="glass-panel rounded-3xl p-4 border-white/10 space-y-3">
        <span className="text-xs font-bold text-white block pb-1 border-b border-white/10 flex items-center justify-between">
          <span>خلاصه حساب و وضعیت مالی</span>
          <span className="text-[10px] text-sky-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            همگام با شتاب
          </span>
        </span>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
            <span className="text-[10px] text-slate-400 block">نقدینگی در دسترس:</span>
            <span className="font-mono font-black text-emerald-400 text-sm block mt-1">
              {totalBalanceTooman.toLocaleString('fa-IR')} تومان
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
            <span className="text-[10px] text-slate-400 block">بانک‌های متصل:</span>
            <span className="font-bold text-sky-300 text-xs block mt-1">
              بلوبانک، رسالت، ملت، پاسارگاد
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================
          ۵. مرکز امنیت و قفل بیومتریک (اثر انگشت و چهره)
         ======================================================== */}
      <div className="glass-panel rounded-3xl p-4 border-white/10 space-y-3">
        <span className="text-xs font-bold text-white block pb-1 border-b border-white/10 flex items-center justify-between">
          <span>امنیت و ورود به برنامه</span>
          <span className="text-[10px] text-emerald-400 font-normal flex items-center gap-1">
            <Lock className="w-3 h-3" />
            رمزنگاری فعال
          </span>
        </span>

        <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center shrink-0">
              <Fingerprint className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <span className="font-bold text-white text-xs block">ورود با اثرانگشت و اسکن چهره</span>
              <span className="text-[10px] text-slate-400 block">ورود سریع به حساب بدون نیاز به رمز عبور</span>
            </div>
          </div>
          
          <button
            onClick={handleToggleBiometric}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
              isBiometric ? 'bg-indigo-600' : 'bg-slate-700'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                isBiometric ? 'translate-x-0' : '-translate-x-5'
              }`}
            />
          </button>
        </div>
      </div>

      {/* ========================================================
          ۶. مرکز دانلود و نصب اپلیکیشن (آیفون، اندروید و رایانه)
         ======================================================== */}
      <div className="glass-panel rounded-3xl p-4 border-sky-500/30 bg-gradient-to-br from-sky-500/10 via-indigo-500/5 to-purple-500/10 space-y-3 relative overflow-hidden group shadow-lg shadow-sky-500/5">
        <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/20 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400 shadow-sm">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-white text-xs block">دانلود و نصب نسخه همراه</span>
              <span className="text-[10px] text-slate-400 block">نصب سریع روی آیفون، اندروید، ویندوز و مک</span>
            </div>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
            سریع و مستقیم
          </span>
        </div>

        <p className="text-[11px] text-slate-300 leading-relaxed">
          با نصب وب‌اپلیکیشن یا پروفایل اختصاصی، برنامه بدون نوار مرورگر و با بالاترین سرعت مانند یک اپلیکیشن بومی اجرا خواهد شد.
        </p>

        <button
          type="button"
          onClick={onOpenInstallModal}
          className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-600 to-purple-600 hover:from-sky-400 hover:to-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25 active:scale-95 transition-all cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>مشاهده و دانلود اپلیکیشن برای دستگاه من</span>
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* ========================================================
          ۷. بخش یکپارچه «درباره ما» با آیکون تمام اپ‌های دیگر خانواده ابر
         ======================================================== */}
      <div className="glass-panel rounded-3xl p-4 border-white/10 space-y-3 text-slate-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-xs text-white">
            <img src="/brand/abarpool.png" alt="ABARPOOL" className="w-8 h-8 rounded-xl border border-white/20 object-cover" />
            <div>
              <div>درباره ABARPOOL و خانواده ابر</div>
              <div className="text-[9.5px] font-normal text-slate-400">نسخه ۲.۰ • ذخیره ایمن روی گوشی + ABARAUTH</div>
            </div>
          </div>
          <a href="https://abargit.vercel.app" target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] font-black">
            ABARGIT
          </a>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'abargit', name: 'ABARGIT', sub: 'سایت محصولات', icon: '/brand/abargit.png', url: 'https://abargit.vercel.app' },
            { id: 'abarfit', name: 'ABARFIT', sub: 'تمرین و باشگاه', icon: '/brand/abarfit.png', url: 'https://abargit.vercel.app/#abarfit' },
            { id: 'abartick', name: 'ABARTICK', sub: 'ساعت دارویی', icon: '/brand/abartick.png', url: 'https://abargit.vercel.app/#abartick' },
            { id: 'abartick-panel', name: 'پنل داروخانه', sub: 'مدیریت داروخانه', icon: '/brand/abartick-panel.png', url: 'https://abargit.vercel.app/#abartick-panel' },
            { id: 'abarpool', name: 'ABARPOOL', sub: 'مدیریت مالی', icon: '/brand/abarpool.png', url: 'https://abargit.vercel.app/#abarpool' },
            { id: 'abarbarq', name: 'ABARBARQ', sub: 'نقشه برق ایران', icon: '/brand/abarbarq.png', url: 'https://abargit.vercel.app/#abarbarq' },
            { id: 'abarjaa', name: 'ABARJAA', sub: 'کافه‌های شهر', icon: '/brand/abarjaa.png', url: 'https://abargit.vercel.app/#abarjaa' },
            { id: 'abardub', name: 'ABARDUB', sub: 'دوبله بازی', icon: '/brand/abardub.png', url: 'https://abargit.vercel.app/#abardub' },
            { id: 'abarul', name: 'ABARUL', sub: 'خط‌کش روابط', icon: '/brand/abarul.png', url: 'https://abargit.vercel.app/#abarul' },
            { id: 'abarleague', name: 'ABARLEAGUE', sub: 'آکادمی لیگ (PC)', icon: '/brand/abarleague.png', url: 'https://abargit.vercel.app/#abarleague' },
            { id: 'abaration', name: 'ABARATION', sub: 'مهاجرت (PC)', icon: '/brand/abaration.png', url: 'https://abargit.vercel.app/#abaration' },
          ].map((app) => (
            <a
              key={app.id}
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`p-2 rounded-2xl border flex flex-col items-center gap-1 text-center transition-transform active:scale-95 ${
                app.id === 'abarpool'
                  ? 'border-emerald-400/50 bg-emerald-500/10'
                  : 'bg-white/[0.04] border-white/[0.08] hover:border-white/20'
              }`}
            >
              <img src={app.icon} alt={app.name} className="w-9 h-9 rounded-xl object-cover border border-white/15" />
              <span className="text-[9.2px] font-black text-white truncate max-w-full">{app.name}</span>
              <span className="text-[8.2px] text-slate-400 truncate max-w-full">{app.sub}</span>
            </a>
          ))}
        </div>
      </div>

      {/* بزرگ‌نمایی آواتار با کلیک */}
      {zoomAvatar && (
        <div
          onClick={() => setZoomAvatar(false)}
          className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-lg flex items-center justify-center p-6"
        >
          <div className="w-56 h-56 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 p-1 overflow-hidden shadow-2xl">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={displayName} className="w-full h-full rounded-full object-cover" />
            ) : (
              <div className="w-full h-full rounded-full bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-7xl font-black text-white">
                {displayName.charAt(0)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* پنجره شیشه‌ای تنظیمات سریع (بازشونده از چرخ‌دنده بالا-چپ) */}
      {isSettingsOpen && (
        <div
          onClick={() => setIsSettingsOpen(false)}
          className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-lg flex items-center justify-center p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[26px] border border-white/15 bg-[#101524]/95 p-5 space-y-3 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between pb-1">
              <span className="text-sm font-black">تنظیمات ABARPOOL</span>
              <button type="button" onClick={() => setIsSettingsOpen(false)} className="p-1.5 rounded-full bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
              <span className="text-xs font-bold">قفل اثرانگشت و اسکن چهره</span>
              <button
                type="button"
                onClick={handleToggleBiometric}
                className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${isBiometric ? 'bg-emerald-500' : 'bg-slate-700'}`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${isBiometric ? 'translate-x-0' : '-translate-x-5'}`} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsSettingsOpen(false);
                onOpenInstallModal?.();
              }}
              className="w-full py-2.5 px-4 rounded-2xl bg-white/[0.06] border border-white/15 text-xs font-bold flex items-center justify-between"
            >
              <span>نصب نسخه همراه روی گوشی و دسکتاپ</span>
              <Download className="w-4 h-4 text-emerald-400" />
            </button>
            <a
              href="https://abargit.vercel.app/#abarpool"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-2xl bg-sky-500/15 border border-sky-400/40 text-sky-300 text-xs font-extrabold flex items-center justify-between"
            >
              <span>درباره برنامه و خانواده ابر (ABARGIT)</span>
              <ChevronLeft className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}

      {/* پنجره شیشه‌ای گزارش باگ (بازشونده از دکمه قرمز بالا-راست) */}
      {isBugOpen && (
        <div
          onClick={() => setIsBugOpen(false)}
          className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-lg flex items-center justify-center p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[26px] border border-red-500/40 bg-[#101524]/95 p-5 space-y-3.5 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-red-500/15 border border-red-500/50 text-red-400 flex items-center justify-center">
                  <Bug className="w-4 h-4" />
                </span>
                <span className="text-sm font-black">گزارش مشکل در ABARPOOL</span>
              </div>
              <button type="button" onClick={() => setIsBugOpen(false)} className="p-1.5 rounded-full bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={4}
              value={bugText}
              onChange={(e) => setBugText(e.target.value)}
              placeholder="مشکل یا پیشنهادی که دیدید را کوتاه بنویسید..."
              className="w-full rounded-2xl border border-white/15 bg-black/40 p-3 text-xs text-white placeholder:text-slate-500 outline-none resize-none"
            />
            <button
              type="button"
              onClick={() => {
                const t = bugText.trim();
                if (!t) return;
                fetch('https://abar-auth-core-bot.vercel.app/api/events', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    event: 'bug_report',
                    app_id: 'abarpool',
                    telegram_id: authUser?.telegramId || null,
                    username: authUser?.username || null,
                    full_name: displayName,
                    message: t,
                  }),
                }).catch(() => {});
                window.open(`https://t.me/ABARFAZL?text=${encodeURIComponent(`گزارش مشکل در ABARPOOL:\n${t}`)}`, '_blank', 'noopener');
                setBugText('');
                setIsBugOpen(false);
              }}
              className="w-full py-2.5 rounded-2xl bg-red-500/20 border border-red-500/50 text-red-300 text-xs font-black active:scale-95 transition-transform"
            >
              ارسال گزارش به پشتیبانی
            </button>
          </div>
        </div>
      )}

      {/* مودال ورود یکپارچه اکوسیستم */}
      <AbarulAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

    </div>
  );
};

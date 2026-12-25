import React, { useState } from 'react';
import { 
  X, 
  Lock, 
  Mail, 
  User, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  ShieldCheck,
  Globe2,
  RefreshCw
} from 'lucide-react';
import { authService, AuthUserState } from '../services/supabase';

interface AbarulAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: AuthUserState) => void;
}

export const AbarulAuthModal: React.FC<AbarulAuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.includes('@')) {
      setErrorMsg('لطفاً یک ایمیل معتبر وارد کنید.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('رمز عبور باید حداقل ۶ رقم یا حرف باشد.');
      return;
    }

    setIsLoading(true);

    try {
      if (mode === 'signin') {
        const res = await authService.signIn(email, password);
        if (res.success && res.user) {
          setSuccessMsg('با موفقیت وارد حساب اکوسیستم شدید!');
          setTimeout(() => {
            onAuthSuccess(res.user!);
            onClose();
          }, 800);
        } else {
          setErrorMsg(res.error || 'ایمیل یا کلمه عبور اشتباه است.');
        }
      } else {
        const res = await authService.signUp(email, password, name);
        if (res.success) {
          setSuccessMsg('حساب اکوسیستم با موفقیت ایجاد شد! اکنون وارد شدید.');
          if (res.user) {
            setTimeout(() => {
              onAuthSuccess(res.user!);
              onClose();
            }, 800);
          } else {
            setTimeout(() => {
              setMode('signin');
              setSuccessMsg('اکانت ساخته شد. لطفاً رمز عبور را وارد کنید.');
            }, 1000);
          }
        } else {
          setErrorMsg(res.error || 'خطا در ثبت‌نام حساب جدید.');
        }
      }
    } catch (err: any) {
      setErrorMsg('خطا در اتصال به سرور مرکزی اکوسیستم.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn select-none">
      <div className="relative w-full max-w-md glass-panel glass-card-neon rounded-3xl p-6 border-indigo-500/40 shadow-2xl overflow-hidden bg-gradient-to-b from-[#0e1629] via-[#090d18] to-[#05070d]">
        
        {/* هاله نورانی پس‌زمینه */}
        <div className="absolute top-0 right-1/4 w-48 h-32 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-48 h-32 bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* دکمه بستن */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* سربرگ هویت اکوسیستم */}
        <div className="text-center mt-2 mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-[11px] font-bold mb-3">
            <Globe2 className="w-3.5 h-3.5 text-sky-400" />
            <span>حساب یکپارچه اکوسیستم (SSO)</span>
          </div>

          <h2 className="text-xl font-black text-white drop-shadow-sm">
            {mode === 'signin' ? 'ورود با حساب اکوسیستم' : 'عضویت در اکوسیستم ابر'}
          </h2>
          
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed px-4">
            یک حساب کاربری واحد برای تمامی سامانه‌های <span className="text-sky-300 font-bold">ابارول (خط‌کش)</span>، <span className="text-indigo-300 font-bold">ابرتیک</span> و <span className="text-emerald-300 font-bold">ابارپول</span>
          </p>
        </div>

        {/* انتخاب بین ورود و ثبت‌نام */}
        <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 mb-5 text-xs font-bold">
          <button
            type="button"
            onClick={() => { setMode('signin'); setErrorMsg(null); }}
            className={`flex-1 py-2.5 rounded-xl transition-all duration-300 ${
              mode === 'signin'
                ? 'bg-gradient-to-r from-indigo-600 to-sky-600 text-white shadow-lg shadow-indigo-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            ورود به حساب
          </button>
          
          <button
            type="button"
            onClick={() => { setMode('signup'); setErrorMsg(null); }}
            className={`flex-1 py-2.5 rounded-xl transition-all duration-300 ${
              mode === 'signup'
                ? 'bg-gradient-to-r from-indigo-600 to-sky-600 text-white shadow-lg shadow-indigo-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            ساخت حساب جدید
          </button>
        </div>

        {/* پیام‌های وضعیت */}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-emerald-300 text-xs">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* فرم ورود و ثبت‌نام */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {mode === 'signup' && (
            <div className="space-y-1">
              <label className="text-slate-300 font-bold block text-[11px]">نام و نام خانوادگی:</label>
              <div className="relative">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: ابوالفضل تاج‌الدینی"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2.5 pl-10 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400 transition-colors"
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-slate-300 font-bold block text-[11px]">ایمیل حساب کاربری:</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                dir="ltr"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2.5 pl-10 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400 transition-colors"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-slate-300 font-bold block text-[11px]">کلمه عبور:</label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="حداقل ۶ کاراکتر"
                dir="ltr"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2.5 pl-10 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400 transition-colors"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-600 to-purple-600 hover:from-sky-400 hover:to-indigo-500 text-white font-black text-sm shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>در حال ارتباط با سرور...</span>
              </>
            ) : mode === 'signin' ? (
              <>
                <span>ورود به سامانه</span>
                <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>ثبت‌نام و عضویت در اکوسیستم</span>
              </>
            )}
          </button>
        </form>

        {/* بنر اطمینان از امنیت و سینک یکپارچه */}
        <div className="mt-5 p-3 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 flex items-center gap-2.5 text-[10px] text-slate-300">
          <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0" />
          <span>
            امنیت و رمزنگاری داده‌ها مطابق با استاندارد جهانی. با ورود به این حساب، اطلاعات شما روی گوشی و وب همواره محفوظ و همگام خواهد بود.
          </span>
        </div>

      </div>
    </div>
  );
};

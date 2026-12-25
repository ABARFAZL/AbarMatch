import React, { useEffect, useRef, useState } from 'react';
import { X, Send, ShieldCheck, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { AuthUserState } from '../services/supabase';

const API_BASE = 'https://abar-auth-core-bot.vercel.app/api';
const BOT_USER = 'AbarAuthCoreBot';
export const ABARPOOL_AUTH_STORAGE_KEY = 'abarpool_abarauth_session_v1';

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
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpStage, setOtpStage] = useState(false);
  const [phoneToken, setPhoneToken] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [loading, setLoading] = useState(false);
  const [waitingTg, setWaitingTg] = useState(false);
  const [showVpn, setShowVpn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [welcome, setWelcome] = useState<AuthUserState | null>(null);
  const pollRef = useRef<number | null>(null);
  const vpnRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
      if (vpnRef.current) clearTimeout(vpnRef.current);
    };
  }, []);

  if (!isOpen) return null;

  const digits = phone.replace(/\D/g, '');
  const phoneReady = digits.length >= 10;

  const persistAndWelcome = (rawProfile: any, sessionToken = '') => {
    const tgId = String(rawProfile?.telegram_id || '');
    const uname = String(rawProfile?.telegram_username || rawProfile?.username || '').replace(/^@/, '');
    const fullName = String(rawProfile?.full_name || 'کاربر ABARPOOL');
    const avatarUrl = String(rawProfile?.avatar_url || '');
    const userPhone = String(rawProfile?.phone || digits || '');
    const mapped: AuthUserState = {
      id: tgId || `abar_${Date.now()}`,
      email: uname ? `@${uname}` : (userPhone || 'ABARAUTH'),
      name: fullName,
      telegramId: tgId,
      username: uname,
      phone: userPhone,
      avatarUrl,
      sessionToken,
    };
    try {
      localStorage.setItem(ABARPOOL_AUTH_STORAGE_KEY, JSON.stringify(mapped));
      const rawLocalUser = localStorage.getItem('abarul_modir_mali_user_v1');
      const cur = rawLocalUser ? JSON.parse(rawLocalUser) : {};
      localStorage.setItem(
        'abarul_modir_mali_user_v1',
        JSON.stringify({
          ...cur,
          name: fullName,
          telegramId: tgId,
          telegram_id: tgId,
          username: uname,
          phone: userPhone,
          avatarUrl: avatarUrl || cur.avatarUrl,
        })
      );
    } catch {}
    setWaitingTg(false);
    setWelcome(mapped);
  };

  const requestPhoneCode = async () => {
    if (!phoneReady || loading) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const r = await fetch(`${API_BASE}/auth/request-phone`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: digits, app_id: 'abarpool', app_name: 'ABARPOOL', platform: 'mobile' }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.login_token) setPhoneToken(String(d.login_token));
      if (r.ok && d.sent_direct) {
        setOtpStage(true);
        setAttempts(0);
      } else {
        setErrorMsg(d.message || 'برای ورود اولیه یک‌بار روی دکمه آبی «ورود سریع با تلگرام» بزنید.');
      }
    } catch {
      setErrorMsg('ارتباط با سرور ABARAUTH برقرار نشد؛ اینترنت یا فیلترشکن را بررسی کنید.');
    } finally {
      setLoading(false);
    }
  };

  const verifyOtpCode = async () => {
    const cleanOtp = otp.replace(/\D/g, '');
    if (cleanOtp.length < 6) {
      setErrorMsg('هر ۶ رقم کد ارسال‌شده در تلگرام را کامل وارد کنید.');
      return;
    }
    if (attempts >= 4) {
      setErrorMsg('سقف ۴ تلاش تکمیل شد؛ دوباره کد بگیرید یا با تلگرام وارد شوید.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const r = await fetch(`${API_BASE}/auth/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login_token: phoneToken, phone: digits, otp_code: cleanOtp, code: cleanOtp, app_id: 'abarpool' }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && (d.profile || d.user)) {
        persistAndWelcome(d.profile || d.user, d.session_token || '');
      } else {
        const next = attempts + 1;
        setAttempts(next);
        setErrorMsg(d.error || `کد نادرست است — ${next} بار سوخته شد • ${Math.max(0, 4 - next)} بار باقی مانده از 4 بار.`);
      }
    } catch {
      setErrorMsg('خطا در بررسی کد تایید.');
    } finally {
      setLoading(false);
    }
  };

  const startTelegramLogin = async () => {
    setWaitingTg(true);
    setShowVpn(false);
    setErrorMsg(null);
    try {
      const reqRes = await fetch(`${API_BASE}/auth/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ app_id: 'abarpool', app_name: 'ABARPOOL', platform: 'mobile', device_name: 'ABARPOOL PWA' }),
      });
      const reqData = await reqRes.json().catch(() => ({}));
      const token = String(reqData.login_token || '');
      const deepLink = String(reqData.deep_link || `https://t.me/${BOT_USER}?start=${token}`);
      if (!token) {
        setWaitingTg(false);
        setErrorMsg('خطا در ساخت پیوند امن ورود؛ دوباره تلاش کنید.');
        return;
      }
      window.open(deepLink, '_blank', 'noopener');
      if (vpnRef.current) clearTimeout(vpnRef.current);
      vpnRef.current = window.setTimeout(() => {
        if (document.visibilityState === 'visible') setShowVpn(true);
      }, 4500);
      const checkNow = async () => {
        try {
          const r = await fetch(`${API_BASE}/auth/status?login_token=${encodeURIComponent(token)}`, { cache: 'no-store' });
          if (!r.ok) return;
          const d = await r.json();
          if (d.approved || d.verified || d.status === 'approved') {
            if (pollRef.current) clearInterval(pollRef.current);
            if (vpnRef.current) clearTimeout(vpnRef.current);
            window.removeEventListener('focus', checkNow);
            document.removeEventListener('visibilitychange', onVis);
            persistAndWelcome(d.profile || d.user || {}, d.session_token || '');
          }
        } catch {}
      };
      const onVis = () => { if (document.visibilityState === 'visible') checkNow(); };
      window.addEventListener('focus', checkNow);
      document.addEventListener('visibilitychange', onVis);
      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = window.setInterval(checkNow, 1500);
    } catch {
      setWaitingTg(false);
      setShowVpn(true);
      setErrorMsg('ارتباط با سرور ABARAUTH برقرار نشد؛ فیلترشکن را روشن کنید.');
    }
  };

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn select-none">
      <div className="relative w-full max-w-sm rounded-[28px] p-6 border border-white/15 bg-[#0b101d]/95 shadow-2xl overflow-hidden text-white">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300"
        >
          <X className="w-4 h-4" />
        </button>

        {welcome ? (
          <div className="flex flex-col items-center text-center py-3 space-y-3">
            <div className="w-[116px] h-[116px] rounded-full bg-gradient-to-tr from-emerald-500 to-cyan-400 p-1 shadow-xl overflow-hidden">
              {welcome.avatarUrl ? (
                <img src={welcome.avatarUrl} alt={welcome.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <div className="w-full h-full rounded-full bg-[#090d18] flex items-center justify-center text-4xl font-black">
                  {(welcome.name || 'ا')[0]}
                </div>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-extrabold">
              <CheckCircle2 className="w-4 h-4" />
              <span>ورود به ABARPOOL تایید شد</span>
            </div>
            <h2 className="text-xl font-black">{welcome.name}</h2>
            {welcome.username && (
              <div dir="ltr" className="text-xs text-slate-400">@{welcome.username}</div>
            )}
            <button
              type="button"
              onClick={() => {
                onAuthSuccess(welcome);
                onClose();
              }}
              className="w-full mt-2 py-3 rounded-2xl bg-emerald-500 text-slate-950 font-black text-sm active:scale-95 transition-transform"
            >
              ادامه و همگام‌سازی ابری
            </button>
          </div>
        ) : (
          <div className="space-y-3.5 pt-2">
            <div className="text-center space-y-1">
              <div className="text-lg font-black">ورود یکپارچه ABARAUTH</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                با حساب مرکزی خانواده ابر وارد شوید تا تمام اطلاعات مالی شما در ابر ذخیره و همگام بماند.
              </p>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 flex items-center gap-2 text-rose-200 text-[11px]">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            <input
              type="tel"
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0912 345 6789"
              className="w-full text-center text-sm font-bold py-3 px-4 rounded-2xl bg-black/40 border border-white/15 text-white placeholder:text-slate-500 outline-none focus:border-sky-400/60"
            />

            <div
              className="overflow-hidden transition-all duration-300 space-y-2.5"
              style={{ maxHeight: phoneReady ? '180px' : '0px', opacity: phoneReady ? 1 : 0 }}
            >
              <button
                type="button"
                disabled={loading}
                onClick={requestPhoneCode}
                className="w-full py-2.5 rounded-2xl bg-amber-400 text-slate-950 font-black text-xs active:scale-95 transition-transform disabled:opacity-60"
              >
                {loading ? 'در حال ارسال...' : 'دریافت کد تایید از تلگرام'}
              </button>

              {otpStage && (
                <div className="space-y-2">
                  <input
                    type="text"
                    dir="ltr"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="کد ۶ رقمی"
                    className="w-full text-center text-base font-black tracking-widest py-2.5 rounded-2xl bg-black/45 border border-emerald-400/40 text-white outline-none"
                  />
                  <button
                    type="button"
                    disabled={loading}
                    onClick={verifyOtpCode}
                    className="w-full py-2.5 rounded-2xl bg-emerald-500 text-slate-950 font-black text-xs active:scale-95 transition-transform"
                  >
                    تایید کد ۶ رقمی
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={startTelegramLogin}
              className="w-full py-3 rounded-2xl bg-[#1D9BD8] hover:bg-[#198ec7] text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-transform"
            >
              {waitingTg ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{waitingTg ? 'منتظر تایید در تلگرام...' : 'ورود سریع با تلگرام'}</span>
            </button>

            {showVpn && (
              <div className="p-2.5 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-[11px] leading-relaxed text-center">
                اگر تلگرام باز نشد، فیلترشکن (VPN) را روشن کنید و دوباره روی «ورود سریع با تلگرام» بزنید.
              </div>
            )}

            <div className="pt-1 flex items-center justify-center gap-1.5 text-[10.5px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
              <span>ربات رسمی تایید هویت بدون پیامک: @{BOT_USER}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

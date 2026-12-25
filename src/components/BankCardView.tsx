import React, { useState } from 'react';
import { BankCard } from '../types';
import { 
  Copy, 
  Check, 
  Star, 
  Trash2, 
  Wifi, 
  Sparkles, 
  CreditCard, 
  ArrowUpRight, 
  Smartphone, 
  ShieldCheck,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

interface BankCardViewProps {
  card: BankCard;
  onSetDefault: (id: string) => void;
  onDelete: (id: string) => void;
}

// لوگوهای برداری اختصاصی و دقیق بانک‌های ایرانی
export const BankLogo: React.FC<{ bankCode: string; className?: string }> = ({ bankCode, className = "w-6 h-6" }) => {
  switch (bankCode) {
    case 'blubank':
      return (
        <div className={`flex items-center gap-1 font-black tracking-tighter text-white ${className}`}>
          <span className="text-cyan-300 font-extrabold text-lg">blu</span>
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-sm shadow-cyan-300" />
        </div>
      );
    case 'resalat':
      return (
        <div className={`flex items-center gap-1.5 ${className}`}>
          <svg viewBox="0 0 32 32" className="w-6 h-6 fill-emerald-300" xmlns="http://www.w3.org/2000/svg">
            <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2.5" />
            <path d="M16 6 L19 13 L26 16 L19 19 L16 26 L13 19 L6 16 L13 13 Z" fill="currentColor" />
          </svg>
          <span className="text-[11px] font-black text-emerald-200">رسالت</span>
        </div>
      );
    case 'pasargad':
      return (
        <div className={`flex items-center gap-1.5 ${className}`}>
          <svg viewBox="0 0 32 32" className="w-6 h-6 fill-amber-300" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 4 C10 4 5 9 5 15 C5 22 16 28 16 28 C16 28 27 22 27 15 C27 9 22 4 16 4 Z" fill="none" stroke="currentColor" strokeWidth="2.2" />
            <circle cx="16" cy="14" r="5" fill="currentColor" />
          </svg>
          <span className="text-[11px] font-black text-amber-200">پاسارگاد</span>
        </div>
      );
    case 'mellat':
      return (
        <div className={`flex items-center gap-1.5 ${className}`}>
          <svg viewBox="0 0 32 32" className="w-6 h-6" xmlns="http://www.w3.org/2000/svg">
            <circle cx="16" cy="16" r="13" fill="#e11d48" />
            <polygon points="16,8 23,20 9,20" fill="#ffffff" />
            <circle cx="16" cy="16" r="3.5" fill="#e11d48" />
          </svg>
          <span className="text-[11px] font-black text-rose-200">ملت</span>
        </div>
      );
    case 'saman':
      return (
        <div className={`flex items-center gap-1.5 ${className}`}>
          <svg viewBox="0 0 32 32" className="w-6 h-6 fill-sky-300" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 18 C12 8 20 8 26 18 C20 14 12 14 6 18 Z" fill="currentColor" />
            <circle cx="16" cy="11" r="3" fill="currentColor" />
          </svg>
          <span className="text-[11px] font-black text-sky-200">سامان</span>
        </div>
      );
    case 'melli':
      return (
        <div className={`flex items-center gap-1.5 ${className}`}>
          <svg viewBox="0 0 32 32" className="w-6 h-6 fill-sky-200" xmlns="http://www.w3.org/2000/svg">
            <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 10 L20 10 L16 22 Z" fill="currentColor" />
          </svg>
          <span className="text-[11px] font-black text-slate-200">ملی ایران</span>
        </div>
      );
    default:
      return (
        <div className={`flex items-center gap-1.5 text-indigo-300 ${className}`}>
          <CreditCard className="w-5 h-5" />
          <span className="text-[11px] font-bold">شتاب</span>
        </div>
      );
  }
};

// دریافت تم رنگی کارت بر اساس بانک
const getCardGradient = (preset: string) => {
  switch (preset) {
    case 'blu_neon':
      return 'from-[#0066cc] via-[#004080] to-[#041126] border-cyan-400/40 shadow-cyan-500/20';
    case 'resalat_teal':
      return 'from-[#0d5c48] via-[#083b2e] to-[#031712] border-emerald-400/40 shadow-emerald-500/20';
    case 'pasargad_gold':
      return 'from-[#996515] via-[#4d330a] to-[#120d03] border-amber-400/40 shadow-amber-500/20';
    case 'mellat_ruby':
      return 'from-[#99001f] via-[#4d0010] to-[#140004] border-rose-400/40 shadow-rose-500/20';
    case 'saman_cyan':
      return 'from-[#005580] via-[#002f47] to-[#040f17] border-sky-400/40 shadow-sky-500/20';
    case 'melli_blue':
      return 'from-[#1e3a8a] via-[#0f172a] to-[#020617] border-blue-400/40 shadow-blue-500/20';
    default:
      return 'from-[#4338ca] via-[#1e1b4b] to-[#09090b] border-indigo-400/40 shadow-indigo-500/20';
  }
};

export const BankCardView: React.FC<BankCardViewProps> = ({
  card,
  onSetDefault,
  onDelete,
}) => {
  const [copiedType, setCopiedType] = useState<'card' | 'sheba' | null>(null);

  const handleCopy = (text: string, type: 'card' | 'sheba') => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 1800);
  };

  // فرمت ۴ رقمی کارت
  const formattedCardNumber = card.cardNumber.replace(/(\d{4})/g, '$1 ').trim();

  // تبدیل ریال به تومان
  const toomanBalance = Math.floor(card.balance / 10);

  return (
    <div className="space-y-2.5 animate-fadeIn">
      
      {/* کارت فیزیکی شبیه‌سازی‌شده اعتباری شتاب */}
      <div 
        className={`relative w-full rounded-3xl p-5 text-white bg-gradient-to-br ${getCardGradient(card.colorPreset)} border shadow-xl overflow-hidden transition-all duration-300 hover:scale-[1.01]`}
      >
        
        {/* افکت نوری پس‌زمینه کارت */}
        <div className="absolute -top-12 -right-12 w-36 h-36 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-cyan-400/10 rounded-full blur-xl pointer-events-none" />

        {/* هدر بالایی کارت: لوگوی بانک + علامت شتاب و وای‌فای */}
        <div className="flex items-center justify-between relative z-10">
          <BankLogo bankCode={card.bankCode} />

          <div className="flex items-center gap-2">
            {card.isDefault && (
              <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 font-bold backdrop-blur-sm">
                <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                کارت اصلی اپ
              </span>
            )}
            <div className="flex items-center gap-1.5 opacity-80">
              <Wifi className="w-4 h-4 text-white rotate-90" />
              <span className="text-[10px] font-black tracking-wider text-slate-200">SHETAB</span>
            </div>
          </div>
        </div>

        {/* چیپ فلزی طلایی هوشمند (EMV Chip) */}
        <div className="my-4 flex items-center justify-between relative z-10">
          <div className="w-10 h-7 rounded-lg bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 p-0.5 shadow-md flex items-center justify-center">
            <div className="w-full h-full border border-amber-700/40 rounded-[5px] grid grid-cols-3 gap-0.5 p-0.5 opacity-90">
              <div className="border-r border-amber-700/30" />
              <div className="border-r border-amber-700/30" />
              <div />
            </div>
          </div>

          {/* نشان اتصال لحظه‌ای به پیامک‌ها */}
          {card.syncSms && (
            <div className="flex items-center gap-1.5 text-[10px] text-emerald-300 bg-emerald-950/50 border border-emerald-500/30 px-2 py-0.5 rounded-full backdrop-blur-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>سینک خودکار پیامک‌ها</span>
            </div>
          )}
        </div>

        {/* شماره ۱۶ رقمی کارت بانکی */}
        <div className="relative z-10 my-2">
          <div className="flex items-center justify-between">
            <p className="font-mono text-base sm:text-lg font-bold tracking-widest text-slate-100 drop-shadow-md select-all" dir="ltr">
              {formattedCardNumber || '۶۲۱۹  ۸۶۱۹  ••••  ••••'}
            </p>
            
            <button
              onClick={() => handleCopy(card.cardNumber, 'card')}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-slate-200 hover:text-white flex items-center gap-1 text-[10px]"
              title="کپی شماره کارت"
            >
              {copiedType === 'card' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span className="text-emerald-300 font-bold">کپی شد</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>کپی</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* اطلاعات پایین کارت: صاحب حساب و انقضا */}
        <div className="flex items-center justify-between text-[11px] text-slate-300 font-medium pt-2 border-t border-white/10 relative z-10">
          <div>
            <span className="block text-[9px] text-slate-400 uppercase font-light">دارنده کارت:</span>
            <span className="font-extrabold text-white text-xs">{card.cardHolder}</span>
          </div>

          <div className="flex items-center gap-4 text-left font-mono">
            <div>
              <span className="block text-[9px] text-slate-400 uppercase font-light">انقضا:</span>
              <span className="text-slate-100 font-bold">{card.expireDate}</span>
            </div>
            {card.cvv2 && (
              <div>
                <span className="block text-[9px] text-slate-400 uppercase font-light">CVV2:</span>
                <span className="text-slate-100 font-bold">{card.cvv2}</span>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* باکس تفصیلی نقش و کارکرد کارت: اینکه هر کارت برای چه کاریه */}
      <div className="glass-panel rounded-2xl p-3.5 border-white/10 space-y-3">
        
        {/* هدف و کاربرد کارت */}
        <div className="flex items-start gap-2.5">
          <div className="w-7 h-7 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center shrink-0 mt-0.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
          </div>
          <div className="flex-1">
            <span className="text-[10px] text-slate-400 block font-medium">کاربرد اختصاصی در برنامه:</span>
            <h4 className="text-xs font-extrabold text-white mt-0.5 leading-relaxed">
              {card.purpose}
            </h4>
          </div>
        </div>

        {/* موجودی و شماره شبا */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-xs">
          
          {/* موجودی لحظه‌ای */}
          <div className="p-2 rounded-xl bg-white/5 border border-white/5">
            <span className="text-[10px] text-slate-400 block">موجودی حساب:</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="font-mono font-black text-emerald-400 text-sm">
                {toomanBalance.toLocaleString('fa-IR')}
              </span>
              <span className="text-[10px] text-slate-300 font-bold">تومان</span>
            </div>
            <span className="text-[9px] text-slate-500 block font-mono mt-0.5">
              ({card.balance.toLocaleString('fa-IR')} ریال)
            </span>
          </div>

          {/* شماره شبا و کپی سریع */}
          <div className="p-2 rounded-xl bg-white/5 border border-white/5 flex flex-col justify-between">
            <div>
              <span className="text-[10px] text-slate-400 block">شماره شبا:</span>
              <p className="font-mono text-[10px] text-slate-200 truncate mt-0.5" dir="ltr">
                {card.shebaNumber}
              </p>
            </div>
            
            <button
              onClick={() => handleCopy(card.shebaNumber, 'sheba')}
              className="mt-1 self-start flex items-center gap-1 text-[10px] text-sky-400 hover:text-sky-300 active:scale-95 font-semibold"
            >
              {copiedType === 'sheba' ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">شبا کپی شد</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>کپی شبا</span>
                </>
              )}
            </button>
          </div>

        </div>

        {/* اکشن‌های مدیریت کارت */}
        <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[11px]">
          {!card.isDefault ? (
            <button
              onClick={() => onSetDefault(card.id)}
              className="flex items-center gap-1 text-slate-300 hover:text-amber-300 active:scale-95 transition-all font-semibold"
            >
              <Star className="w-3.5 h-3.5 text-amber-400" />
              <span>تنظیم به عنوان کارت پیش‌فرض</span>
            </button>
          ) : (
            <span className="flex items-center gap-1 text-emerald-400 font-bold text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              کارت اصلی مدیریت مخارج
            </span>
          )}

          <button
            onClick={() => {
              if (confirm(`آیا از حذف کارت «${card.bankName}» اطمینان دارید؟`)) {
                onDelete(card.id);
              }
            }}
            className="flex items-center gap-1 text-rose-400/80 hover:text-rose-400 active:scale-95 transition-all"
            title="حذف کارت"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>حذف کارت</span>
          </button>
        </div>

      </div>

    </div>
  );
};
import React, { useState } from 'react';
import { BankCard } from '../types';
import { 
  Copy, 
  Check, 
  Trash2, 
  Eye, 
  EyeOff, 
  Sparkles, 
  CreditCard, 
  Edit3, 
  Camera, 
  ChevronDown, 
  ChevronUp,
  Maximize2
} from 'lucide-react';

interface BankCardPhysicalViewProps {
  card: BankCard;
  onDelete: (id: string) => void;
  onUpdateCardImage?: (cardId: string, imageBase64: string) => void;
  onRenameCard?: (cardId: string, newName: string) => void;
}

export const BankCardPhysicalView: React.FC<BankCardPhysicalViewProps> = ({
  card,
  onDelete,
  onUpdateCardImage,
  onRenameCard,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isCardNumberHidden, setIsCardNumberHidden] = useState(true);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState(card.customName || '');
  const [copiedType, setCopiedType] = useState<'card' | 'sheba' | null>(null);

  const handleCopy = (text: string, type: 'card' | 'sheba') => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 1800);
  };

  const handleSaveName = () => {
    setIsEditingName(false);
    if (onRenameCard) {
      onRenameCard(card.id, editedName.trim());
    }
  };

  const handleUploadCustomCardImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUpdateCardImage) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        onUpdateCardImage(card.id, base64);
      }
    };
    reader.readAsDataURL(file);
  };

  // فرمت شماره کارت
  const formattedFullNumber = card.cardNumber.replace(/(\d{4})/g, '$1 ').trim();
  const lastFourDigits = card.cardNumber.slice(-4);
  const maskedCardNumber = isCardNumberHidden 
    ? `••••  ••••  ••••  ${lastFourDigits}` 
    : formattedFullNumber;

  const toomanBalance = Math.floor(card.balance / 10);
  const displayName = card.customName?.trim() || card.bankName;

  // وضعیت بزرگ‌نمایی: زمانی که ماوس روی کارت رفته یا کاربر روی پیش‌نمایش کلیک کرده
  const showFullPreview = isHovered || isExpanded;

  // پس‌زمینه رنگی واقعی برای هر بانک
  const getBankBackground = () => {
    if (card.cardCustomImage) {
      return (
        <div className="absolute inset-0 w-full h-full">
          <img src={card.cardCustomImage} alt={card.bankName} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/30" />
        </div>
      );
    }

    switch (card.bankCode) {
      case 'blubank':
        return (
          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#00387f] via-[#0055b8] to-[#002f6c]">
            <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-[#0066de] opacity-50 blur-lg" />
          </div>
        );
      case 'resalat':
        return (
          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#073b30] via-[#0a5242] to-[#052b23]">
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:12px_12px]" />
          </div>
        );
      case 'pasargad':
        return (
          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#171410] via-[#241e15] to-[#120f0a]">
            <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-amber-500/15 blur-xl" />
          </div>
        );
      case 'mellat':
        return (
          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#1f2124] via-[#2c2f35] to-[#181a1c]">
            <div className="absolute -top-8 -right-8 w-36 h-36 rounded-full bg-[#d90429] opacity-80" />
          </div>
        );
      case 'melli':
        return (
          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#081a30] via-[#0c2340] to-[#061324]">
            <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-sky-500/20 blur-xl" />
          </div>
        );
      default:
        return (
          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#0d1424] via-[#162138] to-[#0b101c]" />
        );
    }
  };

  const renderBankLogo = () => {
    switch (card.bankCode) {
      case 'blubank':
        return (
          <div className="flex items-center gap-1 font-black text-white">
            <span className="text-cyan-300 font-extrabold text-sm tracking-tighter">blu</span>
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          </div>
        );
      case 'resalat':
        return (
          <div className="flex items-center gap-1">
            <svg viewBox="0 0 32 32" className="w-4 h-4 fill-emerald-300">
              <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2.5" />
              <path d="M16 6 L19 13 L26 16 L19 19 L16 26 L13 19 L6 16 L13 13 Z" fill="currentColor" />
            </svg>
            <span className="text-[10px] font-black text-emerald-200">رسالت</span>
          </div>
        );
      case 'pasargad':
        return (
          <div className="flex items-center gap-1">
            <svg viewBox="0 0 32 32" className="w-4 h-4 fill-amber-300">
              <path d="M16 4 C10 4 5 9 5 15 C5 22 16 28 16 28 C16 28 27 22 27 15 C27 9 22 4 16 4 Z" fill="none" stroke="currentColor" strokeWidth="2.2" />
              <circle cx="16" cy="14" r="5" fill="currentColor" />
            </svg>
            <span className="text-[10px] font-black text-amber-200">پاسارگاد</span>
          </div>
        );
      case 'mellat':
        return (
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 rounded-full bg-white p-0.5">
              <svg viewBox="0 0 32 32" className="w-full h-full">
                <circle cx="16" cy="16" r="14" fill="#d90429" />
                <polygon points="16,7 24,21 8,21" fill="#ffffff" />
                <circle cx="16" cy="16" r="3.5" fill="#d90429" />
              </svg>
            </div>
            <span className="text-[10px] font-black text-rose-200">ملت</span>
          </div>
        );
      case 'melli':
        return (
          <div className="flex items-center gap-1">
            <svg viewBox="0 0 32 32" className="w-4 h-4 fill-sky-200">
              <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M12 10 L20 10 L16 22 Z" fill="currentColor" />
            </svg>
            <span className="text-[10px] font-black text-slate-200">ملی</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1 text-sky-400">
            <CreditCard className="w-4 h-4" />
            <span className="text-[10px] font-bold text-white">{card.bankName.split(' ')[0]}</span>
          </div>
        );
    }
  };

  return (
    <div 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative w-full rounded-2xl text-white shadow-lg overflow-hidden border border-white/10 transition-all duration-300 bg-[#0c1222] group"
    >
      
      {/* پس‌زمینه کارت بانکی */}
      {getBankBackground()}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />

      {/* =========================================================
          ۱. لایه مینیمال (نمای پیش‌فرض سبک، خلوت و آرامش‌بخش)
         ========================================================= */}
      <div className="relative z-10 p-3 flex items-center justify-between gap-3">
        
        {/* سمت راست: لوگوی بانک + نام دلخواه کارت (با امکان ویرایش) */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="shrink-0">
            {renderBankLogo()}
          </div>

          <div className="min-w-0">
            {isEditingName ? (
              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <input
                  type="text"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                  placeholder="نام دلخواه کارت..."
                  autoFocus
                  className="bg-black/60 border border-sky-400 rounded-lg px-2 py-0.5 text-white text-xs font-bold outline-none w-32"
                />
                <button
                  onClick={handleSaveName}
                  className="p-1 rounded-md bg-emerald-600 text-white text-[10px] font-bold hover:bg-emerald-500"
                >
                  <Check className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 group/title">
                <span className="font-extrabold text-white text-xs truncate max-w-[130px] sm:max-w-[180px]">
                  {displayName}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsEditingName(true);
                  }}
                  className="opacity-0 group-hover/title:opacity-100 p-0.5 text-slate-400 hover:text-white transition-opacity"
                  title="ویرایش نام کارت"
                >
                  <Edit3 className="w-2.5 h-2.5" />
                </button>
              </div>
            )}

            {/* کاربرد ادغام شده به صورت متن باریک و مینیمال */}
            <span className="text-[10px] text-sky-200/80 block truncate max-w-[140px] sm:max-w-[200px] mt-0.5">
              {card.purpose}
            </span>
          </div>
        </div>

        {/* سمت چپ: شماره کارت ماسک‌شده با دکمه Hide/Show + موجودی + دکمه پیش‌نمایش */}
        <div className="flex items-center gap-3 shrink-0">
          
          {/* شماره کارت با کلید مخفی‌سازی / آشکارسازی (Hide Button) */}
          <div className="flex items-center gap-1.5 bg-black/40 px-2 py-1 rounded-xl border border-white/10 font-mono text-xs">
            <span className="font-bold tracking-wider text-slate-200 select-all" dir="ltr">
              {maskedCardNumber}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsCardNumberHidden(!isCardNumberHidden);
              }}
              className="p-0.5 text-slate-400 hover:text-white transition-colors"
              title={isCardNumberHidden ? 'نمایش شماره کامل کارت' : 'مخفی‌سازی شماره کارت'}
            >
              {isCardNumberHidden ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-amber-300" />}
            </button>
          </div>

          {/* موجودی حساب */}
          <div className="text-left font-mono">
            <div className="flex items-baseline gap-1">
              <span className="font-black text-emerald-400 text-xs sm:text-sm">
                {toomanBalance.toLocaleString('fa-IR')}
              </span>
              <span className="text-[9px] text-slate-300 font-bold">تومان</span>
            </div>
          </div>

          {/* دکمه پیش‌نمایش / باز کردن جزئیات */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white border border-white/10 transition-all active:scale-95"
            title={isExpanded ? 'بستن پیش‌نمایش' : 'پیش‌نمایش و بزرگ‌نمایی کارت'}
          >
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

        </div>

      </div>

      {/* =========================================================
          ۲. پیش‌نمایش بزرگ و لوکس (در هاور ماوس یا باز شدن پیش‌نمایش)
         ========================================================= */}
      {showFullPreview && (
        <div className="relative z-10 px-3.5 pb-3.5 pt-2 border-t border-white/15 space-y-2.5 animate-fadeIn">
          
          {/* ردیف شماره کامل ۱۶ رقمی با دکمه کپی و دکمه مخفی‌سازی */}
          <div className="flex items-center justify-between bg-black/50 p-2 rounded-xl border border-white/10">
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400">شماره کارت:</span>
              <span className="font-mono text-sm font-black tracking-widest text-white select-all" dir="ltr">
                {isCardNumberHidden ? `••••  ••••  ••••  ${lastFourDigits}` : formattedFullNumber}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsCardNumberHidden(!isCardNumberHidden)}
                className="p-1 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all text-[10px] flex items-center gap-1"
                title="مخفی یا آشکار کردن شماره"
              >
                {isCardNumberHidden ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-amber-300" />}
                <span>{isCardNumberHidden ? 'نمایش' : 'مخفی'}</span>
              </button>

              <button
                onClick={() => handleCopy(card.cardNumber, 'card')}
                className="p-1 px-2 rounded-md bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white transition-all text-[10px] flex items-center gap-1"
                title="کپی شماره کارت"
              >
                {copiedType === 'card' ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-400 font-bold">کپی شد</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>کپی</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* ردیف جزئیات: CVV2 و انقضا ➔ شماره شبا ➔ مدل و نوع حساب (در انتها) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px] text-slate-300 pt-1">
            
            {/* ۱. تاریخ انقضا و CVV2 */}
            <div className="p-1.5 rounded-lg bg-white/5 border border-white/5 flex items-center justify-between font-mono">
              <span>انقضا: <b className="text-white">{card.expireDate}</b></span>
              {card.cvv2 && <span>CVV2: <b className="text-white">{card.cvv2}</b></span>}
            </div>

            {/* ۲. شماره شبا با دکمه کپی */}
            <div className="p-1.5 rounded-lg bg-white/5 border border-white/5 flex items-center justify-between font-mono">
              <div className="truncate">
                <span className="text-slate-400 ml-1">شبا:</span>
                <span className="text-slate-200 truncate" dir="ltr">{card.shebaNumber}</span>
              </div>
              <button
                onClick={() => handleCopy(card.shebaNumber, 'sheba')}
                className="p-0.5 text-sky-400 hover:text-sky-300 shrink-0 ml-1"
                title="کپی شبا"
              >
                {copiedType === 'sheba' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>

            {/* ۳. مدل و نوع حساب (در انتهای لیست) */}
            <div className="p-1.5 rounded-lg bg-white/5 border border-white/5 flex items-center justify-between">
              <span className="text-slate-400">مدل حساب:</span>
              <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-200 font-bold border border-cyan-500/30 text-[9px]">
                {card.accountModelLabel || 'قرض‌الحسنه پس‌انداز'}
              </span>
            </div>

          </div>

          {/* نوار پایین پیش‌نمایش: تغییر نام، عکس کارت و حذف کارت */}
          <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsEditingName(true)}
                className="flex items-center gap-1 text-slate-300 hover:text-white"
              >
                <Edit3 className="w-3 h-3 text-sky-400" />
                <span>تغییر نام کارت</span>
              </button>

              <label className="flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer">
                <Camera className="w-3 h-3 text-amber-400" />
                <span>تغییر تصویر کارت</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleUploadCustomCardImage} />
              </label>
            </div>

            <button
              onClick={() => {
                if (confirm(`آیا از حذف کارت «${card.bankName}» اطمینان دارید؟`)) {
                  onDelete(card.id);
                }
              }}
              className="flex items-center gap-1 text-rose-400 hover:text-rose-300"
            >
              <Trash2 className="w-3 h-3" />
              <span>حذف کارت</span>
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
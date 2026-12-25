import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  Car, 
  Home, 
  Coins, 
  Briefcase, 
  Smartphone, 
  Plane, 
  Sofa, 
  CreditCard, 
  HelpCircle,
  Calendar,
  CheckCircle2,
  DollarSign
} from 'lucide-react';
import { FuturePurchaseItem, LifeDimension, FuturePriority, FutureStatus } from '../types';

interface AddFuturePurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Omit<FuturePurchaseItem, 'id' | 'orderNumber' | 'createdAt'>, editId?: string) => void;
  editingItem?: FuturePurchaseItem | null;
  totalExistingCount: number;
}

export const DIMENSIONS: {
  id: LifeDimension;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
}[] = [
  {
    id: 'vehicle',
    label: 'خودرو و جابجایی',
    icon: Car,
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-400/40',
    description: 'خرید، ارتقا یا تعویض خودرو و موتور'
  },
  {
    id: 'property',
    label: 'مسکن و ملک',
    icon: Home,
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/10',
    borderColor: 'border-emerald-400/40',
    description: 'خرید خانه، زمین، ویلا یا بازسازی'
  },
  {
    id: 'gold',
    label: 'طلا و اندوخته مالی',
    icon: Coins,
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-400/40',
    description: 'شمش، سکه، طلا و پس‌انداز نقد'
  },
  {
    id: 'business',
    label: 'کار و بیزینس',
    icon: Briefcase,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-400/40',
    description: 'تجهیزات شغلی، ابزار کار و دفتر'
  },
  {
    id: 'digital',
    label: 'فناوری و شخصی',
    icon: Smartphone,
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-500/10',
    borderColor: 'border-cyan-400/40',
    description: 'گوشی، لپ‌تاپ، ساعت هوشمند و گجت'
  },
  {
    id: 'lifestyle',
    label: 'سفر و تجربه زندگی',
    icon: Plane,
    color: 'text-fuchsia-400',
    bgColor: 'bg-fuchsia-500/10',
    borderColor: 'border-fuchsia-400/40',
    description: 'سفرهای داخلی/خارجی، آموزش و تفریح'
  },
  {
    id: 'home_comfort',
    label: 'خانه و رفاه خانواده',
    icon: Sofa,
    color: 'text-rose-400',
    bgColor: 'bg-rose-500/10',
    borderColor: 'border-rose-400/40',
    description: 'لوازم خانگی، جهیزیه و دکوراسیون'
  },
  {
    id: 'debt_freedom',
    label: 'آزادی از بدهی',
    icon: CreditCard,
    color: 'text-violet-400',
    bgColor: 'bg-violet-500/10',
    borderColor: 'border-violet-400/40',
    description: 'تسویه وام‌ها، اقساط و چک‌ها'
  },
  {
    id: 'other',
    label: 'سایر اهداف و آرزوها',
    icon: HelpCircle,
    color: 'text-slate-300',
    bgColor: 'bg-slate-500/10',
    borderColor: 'border-slate-400/40',
    description: 'هر برنامه دلخواه دیگر برای آینده'
  }
];

export const AddFuturePurchaseModal: React.FC<AddFuturePurchaseModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingItem,
  totalExistingCount,
}) => {
  const [title, setTitle] = useState('');
  const [dimension, setDimension] = useState<LifeDimension>('vehicle');
  const [estimatedCostToman, setEstimatedCostToman] = useState<string>('');
  const [currentSavedToman, setCurrentSavedToman] = useState<string>('');
  const [targetTimeframe, setTargetTimeframe] = useState('تا ۶ ماه آینده');
  const [priority, setPriority] = useState<FuturePriority>('important');
  const [status, setStatus] = useState<FutureStatus>('planning');
  const [motivationNote, setMotivationNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingItem) {
      setTitle(editingItem.title);
      setDimension(editingItem.dimension);
      setEstimatedCostToman(editingItem.estimatedCost ? Math.round(editingItem.estimatedCost / 10).toString() : '');
      setCurrentSavedToman(editingItem.currentSaved ? Math.round(editingItem.currentSaved / 10).toString() : '');
      setTargetTimeframe(editingItem.targetTimeframe || 'تا ۶ ماه آینده');
      setPriority(editingItem.priority || 'important');
      setStatus(editingItem.status || 'planning');
      setMotivationNote(editingItem.motivationNote || '');
    } else {
      resetForm();
    }
  }, [editingItem, isOpen]);

  const resetForm = () => {
    setTitle('');
    setDimension('vehicle');
    setEstimatedCostToman('');
    setCurrentSavedToman('');
    setTargetTimeframe('تا ۶ ماه آینده');
    setPriority('important');
    setStatus('planning');
    setMotivationNote('');
    setError(null);
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('لطفاً عنوان خرید یا هدف آینده خود را بنویسید');
      return;
    }

    const costTomanNum = parseFloat(estimatedCostToman.replace(/,/g, '')) || 0;
    if (costTomanNum <= 0) {
      setError('لطفاً مبلغ برآورد قیمت را به تومان مشخص کنید');
      return;
    }

    const savedTomanNum = parseFloat(currentSavedToman.replace(/,/g, '')) || 0;

    const dataToSave = {
      title: title.trim(),
      dimension,
      estimatedCost: costTomanNum * 10, // تبدیل تومان به ریال
      currentSaved: savedTomanNum * 10,  // تبدیل تومان به ریال
      targetTimeframe: targetTimeframe.trim() || 'در آینده',
      priority,
      status,
      motivationNote: motivationNote.trim() || undefined,
      isAchieved: status === 'achieved',
      achievedDate: status === 'achieved' 
        ? new Intl.DateTimeFormat('fa-IR-u-nu-latn').format(new Date()) 
        : undefined,
    };

    onSave(dataToSave, editingItem?.id);
    onClose();
  };

  // قالب‌بندی مبلغ به تومان با حروف فارسی
  const formatTomanPreview = (valStr: string) => {
    const num = parseFloat(valStr.replace(/,/g, '')) || 0;
    if (num <= 0) return '';
    if (num >= 1000000000) {
      const billions = (num / 1000000000).toLocaleString('fa-IR', { maximumFractionDigits: 2 });
      return `${billions} میلیارد تومان`;
    }
    if (num >= 1000000) {
      const millions = (num / 1000000).toLocaleString('fa-IR', { maximumFractionDigits: 1 });
      return `${millions} میلیون تومان`;
    }
    return `${num.toLocaleString('fa-IR')} تومان`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div 
        className="w-full max-w-lg bg-slate-900/95 border border-white/15 rounded-t-[32px] sm:rounded-[32px] max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
        style={{
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.75), 0 0 30px rgba(245, 158, 11, 0.2)'
        }}
      >
        {/* هدر مدال */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500/30 to-amber-400/10 border border-amber-400/40 flex items-center justify-center text-amber-300 shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>{editingItem ? 'ویرایش هدف خرید آینده' : 'ثبت آینده جدید در زندگی'}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 font-mono">
                  {editingItem ? `#${editingItem.orderNumber}` : `${totalExistingCount + 1} از ۱۰۰`}
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                برنامه‌ریزی خرید در ابعاد مختلف زندگی متصل به دارایی‌ها
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* محتوای اسکرول‌خور */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs">
              {error}
            </div>
          )}

          {/* ۱. انتخاب بعد زندگی برگرفته از دارایی‌ها */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-200 block">
              بعد زندگی (مرتبط با دارایی‌ها)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {DIMENSIONS.map((dim) => {
                const Icon = dim.icon;
                const isSelected = dimension === dim.id;
                return (
                  <button
                    key={dim.id}
                    type="button"
                    onClick={() => setDimension(dim.id)}
                    className={`p-2 rounded-2xl border text-right transition-all flex flex-col gap-1 ${
                      isSelected 
                        ? `${dim.bgColor} ${dim.borderColor} ring-1 ring-amber-400/50 scale-[1.02] shadow-md` 
                        : 'bg-white/5 border-white/10 hover:border-white/20 opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <Icon className={`w-4 h-4 ${dim.color}`} />
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />}
                    </div>
                    <span className="text-[11px] font-bold text-white block truncate leading-tight">
                      {dim.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ۲. عنوان هدف یا خرید */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-200 block">
              عنوان خرید یا هدف آینده
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: خرید پژو ۲۰۷ دنده‌ای یا لپ‌تاپ مهندسی"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white/5 border border-white/15 focus:border-amber-400 text-white text-xs outline-none transition-all placeholder:text-slate-500"
            />
          </div>

          {/* ۳. مبالغ برآورد و پس‌انداز شده */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-200 block">
                برآورد قیمت (تومان)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={estimatedCostToman}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9]/g, '');
                  setEstimatedCostToman(raw ? Number(raw).toLocaleString('en-US') : '');
                }}
                placeholder="مثلاً 50,000,000"
                className="w-full px-3 py-2.5 rounded-2xl bg-white/5 border border-white/15 focus:border-amber-400 text-white text-xs outline-none font-mono text-left dir-ltr"
              />
              {estimatedCostToman && (
                <span className="text-[10px] text-amber-300 font-bold block truncate">
                  {formatTomanPreview(estimatedCostToman)}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-200 block">
                مبلغ آماده تا الان (تومان)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={currentSavedToman}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9]/g, '');
                  setCurrentSavedToman(raw ? Number(raw).toLocaleString('en-US') : '');
                }}
                placeholder="مثلاً 20,000,000"
                className="w-full px-3 py-2.5 rounded-2xl bg-white/5 border border-white/15 focus:border-amber-400 text-white text-xs outline-none font-mono text-left dir-ltr"
              />
              {currentSavedToman && (
                <span className="text-[10px] text-emerald-400 font-bold block truncate">
                  {formatTomanPreview(currentSavedToman)}
                </span>
              )}
            </div>
          </div>

          {/* ۴. اولویت و افق زمانی */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-200 block">
                اولویت در زندگی
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as FuturePriority)}
                className="w-full px-3 py-2.5 rounded-2xl bg-slate-800 border border-white/15 focus:border-amber-400 text-white text-xs outline-none"
              >
                <option value="essential">ضروری و اساسی</option>
                <option value="important">مهم و باارزش</option>
                <option value="dream">رویایی و بلندپروازانه</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-200 block">
                افق زمانی هدف
              </label>
              <input
                type="text"
                value={targetTimeframe}
                onChange={(e) => setTargetTimeframe(e.target.value)}
                placeholder="مثلاً تا پایان پاییز یا سال بعد"
                className="w-full px-3 py-2.5 rounded-2xl bg-white/5 border border-white/15 focus:border-amber-400 text-white text-xs outline-none"
              />
            </div>
          </div>

          {/* ۵. وضعیت خرید */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-200 block">
              وضعیت برنامه
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: 'planning', label: 'برنامه‌ریزی' },
                { id: 'saving', label: 'در حال پس‌انداز' },
                { id: 'ready', label: 'آماده خرید' },
                { id: 'achieved', label: '🎉 خریده شد' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatus(st.id as FutureStatus)}
                  className={`py-2 px-1 rounded-xl text-[11px] font-bold border transition-all truncate ${
                    status === st.id 
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300' 
                      : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* ۶. یادداشت انگیزه شخصی */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-200 block">
              انگیزه یا یادداشت شخصی برای این خرید
            </label>
            <textarea
              value={motivationNote}
              onChange={(e) => setMotivationNote(e.target.value)}
              rows={2}
              placeholder="چرا این خرید برای کیفیت زندگی یا دارایی‌های من مهم است؟"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white/5 border border-white/15 focus:border-amber-400 text-white text-xs outline-none resize-none placeholder:text-slate-500"
            />
          </div>

          {/* دکمه ذخیره نهایی */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 font-black text-xs hover:brightness-110 active:scale-[0.98] transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-slate-950" />
              <span>{editingItem ? 'ذخیره تغییرات هدف' : 'ثبت و افزودن به ۱۰۰ آینده زندگی'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import { BankTransaction, BankCard } from '../types';
import { AddCardModal } from './AddCardModal';
import {
  Search,
  Calendar,
  ArrowDownLeft,
  ArrowUpRight,
  FileSpreadsheet,
  Plus,
  CreditCard,
  Copy,
  Check,
  Smartphone,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react';

interface TransactionListProps {
  transactions: BankTransaction[];
  cards: BankCard[];
  ownerName: string;
  onAddNew: () => void;
  onOpenSms: () => void;
  onAddCard: (card: BankCard) => void;
  onDeleteCard?: (id: string) => void;
}

function getCardGradient(bankCode: string): string {
  switch (bankCode) {
    case 'blubank':
      return 'from-[#00449e] via-[#0060d6] to-[#002d6b]';
    case 'resalat':
      return 'from-[#074d3d] via-[#0a6b54] to-[#052e24]';
    case 'pasargad':
      return 'from-[#423212] via-[#705520] to-[#261d0a]';
    case 'mellat':
      return 'from-[#6b1426] via-[#9e1d36] to-[#3d0a15]';
    case 'saman':
      return 'from-[#063f6e] via-[#0b61a6] to-[#042442]';
    default:
      return 'from-[#1e293b] via-[#334155] to-[#0f172a]';
  }
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  cards,
  ownerName,
  onAddNew,
  onOpenSms,
  onAddCard,
  onDeleteCard,
}) => {
  const [selectedCardId, setSelectedCardId] = useState<string>('all');
  const [isAddCardOpen, setIsAddCardOpen] = useState(false);
  const [hideNumbers, setHideNumbers] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'deposit' | 'withdrawal'>('all');

  const activeCard = useMemo(
    () => cards.find((c) => c.id === selectedCardId) || null,
    [cards, selectedCardId]
  );

  const handleCopyText = (txt: string, key: string) => {
    navigator.clipboard.writeText(txt);
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(transactions.map((t) => t.shamsiYear).filter(Boolean)));
    return years.sort().reverse();
  }, [transactions]);

  const monthNames: Record<string, string> = {
    '01': 'فروردین',
    '02': 'اردیبهشت',
    '03': 'خرداد',
    '04': 'تیر',
    '05': 'مرداد',
    '06': 'شهریور',
    '07': 'مهر',
    '08': 'آبان',
    '09': 'آذر',
    '10': 'دی',
    '11': 'بهمن',
    '12': 'اسفند',
  };

  const categories = [
    { id: 'all', label: 'همه دسته‌ها' },
    { id: 'خرید فروشگاهی', label: 'فروشگاه' },
    { id: 'خرید اینترنتی', label: 'اینترنتی' },
    { id: 'درآمد و واریزی', label: 'واریزی' },
    { id: 'انتقال و کارت به کارت', label: 'انتقال' },
    { id: 'بسته اینترنت', label: 'اینترنت' },
    { id: 'شارژ سیم‌کارت', label: 'شارژ' },
    { id: 'کارمزد بانکی', label: 'کارمزد' },
    { id: 'قبض و خدمات', label: 'قبوض' },
  ];

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (selectedYear !== 'all' && t.shamsiYear !== selectedYear) return false;
      if (selectedMonth !== 'all' && t.shamsiMonth !== selectedMonth) return false;
      if (selectedCategory !== 'all' && t.categoryLabel !== selectedCategory) return false;
      if (typeFilter === 'deposit' && t.deposit <= 0) return false;
      if (typeFilter === 'withdrawal' && t.withdrawal <= 0) return false;

      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const matchSearch =
          t.description.toLowerCase().includes(q) ||
          (t.counterpartyName && t.counterpartyName.toLowerCase().includes(q)) ||
          t.transactionType.toLowerCase().includes(q) ||
          t.date.includes(q);
        if (!matchSearch) return false;
      }

      return true;
    });
  }, [transactions, selectedYear, selectedMonth, selectedCategory, typeFilter, searchQuery]);

  const totalFilteredDeposits = useMemo(() => filtered.reduce((sum, t) => sum + t.deposit, 0), [filtered]);
  const totalFilteredWithdrawals = useMemo(() => filtered.reduce((sum, t) => sum + t.withdrawal, 0), [filtered]);

  const handleExportCsv = () => {
    let csv = '\uFEFFردیف,تاریخ,نوع تراکنش,شرح,برداشت (ریال),واریز (ریال),مانده (ریال)\n';
    filtered.forEach((t) => {
      csv += `${t.rowNumber},"${t.date}","${t.transactionType}","${t.description.replace(/"/g, '""')}",${t.withdrawal},${t.deposit},${t.balance}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `abarpool_transactions_${selectedYear}_${selectedMonth}.csv`;
    link.click();
  };

  return (
    <div className="space-y-3.5 text-xs">
      {/* ۱. اسلایدر چپ و راست شونده کارت‌های بانکی + کارت افزودن کارت جدید */}
      <div className="flex items-stretch gap-2.5 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar">
        {/* کارت خلاصه همه حساب‌ها */}
        <button
          type="button"
          onClick={() => setSelectedCardId('all')}
          className={`snap-start shrink-0 w-36 rounded-2xl p-3 text-right border transition-all lg-squish flex flex-col justify-between ${
            selectedCardId === 'all'
              ? 'bg-sky-500/20 border-sky-400 shadow-[0_6px_20px_-6px_rgba(56,189,248,0.5)]'
              : 'glass-panel border-white/10 opacity-80'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-white">همه کارت‌ها</span>
            <CreditCard className="w-4 h-4 text-sky-400" />
          </div>
          <div className="mt-3">
            <span className="text-[10px] text-slate-300 block">
              {cards.length.toLocaleString('fa-IR')} کارت ثبت‌شده
            </span>
            <span className="text-xs font-extrabold text-sky-300 block mt-0.5 tabular-nums">
              {transactions.length.toLocaleString('fa-IR')} تراکنش
            </span>
          </div>
        </button>

        {/* کارت‌های بانکی چپ‌وراست‌شونده */}
        {cards.map((card) => {
          const isSelected = selectedCardId === card.id;
          const tomanBal = Math.floor((card.balance || 0) / 10);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setSelectedCardId(card.id)}
              className={`snap-start shrink-0 w-56 rounded-2xl p-3 text-right border relative overflow-hidden transition-all lg-squish flex flex-col justify-between bg-gradient-to-br ${getCardGradient(
                card.bankCode
              )} ${
                isSelected
                  ? 'border-white ring-2 ring-sky-400/60 shadow-lg'
                  : 'border-white/20 opacity-85 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2 relative z-10">
                <span className="text-[11px] font-extrabold text-white truncate">
                  {card.customName || card.bankName}
                </span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-black/30 text-white/90 shrink-0">
                  {card.bankName.split(' ')[0]}
                </span>
              </div>

              <div className="my-2 text-center tracking-widest text-xs font-bold text-white/90 dir-ltr tabular-nums relative z-10">
                •••• {card.cardNumber.slice(-4)}
              </div>

              <div className="flex items-center justify-between text-[10px] text-white/90 relative z-10">
                <span className="opacity-75">موجودی:</span>
                <span className="font-extrabold tabular-nums">
                  {tomanBal.toLocaleString('fa-IR')} ت
                </span>
              </div>
            </button>
          );
        })}

        {/* دکمه افزودن کارت بانکی در لیست */}
        <button
          type="button"
          onClick={() => setIsAddCardOpen(true)}
          className="snap-start shrink-0 w-36 rounded-2xl p-3 border border-dashed border-sky-400/45 bg-sky-500/10 hover:bg-sky-500/20 flex flex-col items-center justify-center gap-1.5 text-sky-200 lg-squish"
        >
          <span className="w-8 h-8 rounded-full bg-sky-500/20 border border-sky-400/40 flex items-center justify-center">
            <Plus className="w-4 h-4" />
          </span>
          <span className="text-[11px] font-bold">افزودن کارت</span>
        </button>
      </div>

      {/* ۲. جزئیات کارت انتخاب‌شده زیر نوار کارت‌ها */}
      {activeCard && (
        <div className="glass-panel rounded-2xl p-3.5 border border-sky-400/30 space-y-2.5 animate-fadeIn">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-extrabold text-white">
                {activeCard.customName || activeCard.bankName}
              </h3>
              <span className="text-[10px] text-slate-400">{activeCard.purpose}</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setHideNumbers((h) => !h)}
                className="p-1.5 rounded-xl bg-white/5 border border-white/10 text-slate-300"
                title="نمایش یا مخفی کردن شماره"
              >
                {hideNumbers ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>
              {onDeleteCard && (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteCard(activeCard.id);
                    setSelectedCardId('all');
                  }}
                  className="p-1.5 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 text-slate-300 hover:text-rose-300"
                  title="حذف کارت"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="p-2 rounded-xl bg-black/30 border border-white/10 flex items-center justify-between gap-1">
              <div className="min-w-0">
                <span className="text-[9.5px] text-slate-400 block">شماره کارت</span>
                <span className="text-[11px] font-bold text-white tabular-nums block truncate dir-ltr">
                  {hideNumbers
                    ? `•••• ${activeCard.cardNumber.slice(-4)}`
                    : activeCard.cardNumber.replace(/(\d{4})/g, '$1 ').trim()}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopyText(activeCard.cardNumber, 'card')}
                className="p-1 rounded-lg bg-white/10 text-slate-200 shrink-0"
              >
                {copiedField === 'card' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>

            <div className="p-2 rounded-xl bg-black/30 border border-white/10 flex items-center justify-between gap-1">
              <div className="min-w-0">
                <span className="text-[9.5px] text-slate-400 block">موجودی کارت</span>
                <span className="text-[11px] font-extrabold text-emerald-300 tabular-nums block truncate">
                  {Math.floor((activeCard.balance || 0) / 10).toLocaleString('fa-IR')} تومان
                </span>
              </div>
              {activeCard.shebaNumber && (
                <button
                  type="button"
                  onClick={() => handleCopyText(activeCard.shebaNumber, 'sheba')}
                  className="p-1 rounded-lg bg-white/10 text-slate-200 shrink-0 text-[9px]"
                  title="کپی شبا"
                >
                  {copiedField === 'sheba' ? <Check className="w-3 h-3 text-emerald-400" /> : 'شبا'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ۳. دکمه‌های عملیات صورتحساب زیر کارت‌ها */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onAddNew}
          className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-200 text-[11px] font-bold lg-squish"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>ثبت تراکنش</span>
        </button>
        <button
          type="button"
          onClick={onOpenSms}
          className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-[11px] font-bold lg-squish"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>پیامک بانکی</span>
        </button>
        <button
          type="button"
          onClick={handleExportCsv}
          className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-white/5 border border-white/15 text-slate-200 text-[11px] font-bold lg-squish"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
          <span>خروجی اکسل</span>
        </button>
      </div>

      {/* ۴. فیلترهای بازه زمانی و جستجو */}
      <div className="glass-panel rounded-2xl p-3 space-y-2.5">
        <div className="flex items-center justify-between text-slate-300 font-bold">
          <div className="flex items-center gap-1.5 text-sky-400">
            <Calendar className="w-4 h-4" />
            <span>بازه زمانی و فیلتر:</span>
          </div>
          <span className="text-[11px] text-slate-400">
            {selectedYear === 'all' ? 'همه سال‌ها' : `سال ${selectedYear}`} •{' '}
            {selectedMonth === 'all' ? 'همه ماه‌ها' : monthNames[selectedMonth]}
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setSelectedYear('all')}
            className={`px-3 py-1 rounded-xl text-[11px] font-semibold shrink-0 ${
              selectedYear === 'all' ? 'bg-indigo-600 text-white' : 'bg-white/5 border border-white/10 text-slate-400'
            }`}
          >
            همه سال‌ها
          </button>
          {availableYears.map((yr) => (
            <button
              key={yr}
              onClick={() => setSelectedYear(yr)}
              className={`px-3 py-1 rounded-xl text-[11px] font-semibold shrink-0 ${
                selectedYear === yr ? 'bg-indigo-600 text-white' : 'bg-white/5 border border-white/10 text-slate-400'
              }`}
            >
              سال {yr}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setSelectedMonth('all')}
            className={`px-2.5 py-1 rounded-lg text-[10px] whitespace-nowrap ${
              selectedMonth === 'all' ? 'bg-sky-500 text-white font-bold' : 'bg-white/5 text-slate-400'
            }`}
          >
            همه ماه‌ها
          </button>
          {Object.entries(monthNames).map(([mNum, mName]) => (
            <button
              key={mNum}
              onClick={() => setSelectedMonth(mNum)}
              className={`px-2.5 py-1 rounded-lg text-[10px] whitespace-nowrap ${
                selectedMonth === mNum ? 'bg-sky-500 text-white font-bold' : 'bg-white/5 text-slate-400'
              }`}
            >
              {mName}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
          <input
            type="text"
            placeholder="جستجو در شرح، نام اشخاص یا مبلغ..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl pr-9 pl-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400 text-xs"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1 rounded-xl text-[10px] whitespace-nowrap ${
                selectedCategory === cat.id
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'bg-white/5 border border-white/10 text-slate-400'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 bg-black/40 p-0.5 rounded-xl border border-white/10 w-fit">
          <button
            onClick={() => setTypeFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-[10px] ${
              typeFilter === 'all' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400'
            }`}
          >
            همه ({filtered.length.toLocaleString('fa-IR')})
          </button>
          <button
            onClick={() => setTypeFilter('deposit')}
            className={`px-2.5 py-1 rounded-lg text-[10px] ${
              typeFilter === 'deposit' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400'
            }`}
          >
            واریز
          </button>
          <button
            onClick={() => setTypeFilter('withdrawal')}
            className={`px-2.5 py-1 rounded-lg text-[10px] ${
              typeFilter === 'withdrawal' ? 'bg-rose-600 text-white font-bold' : 'text-slate-400'
            }`}
          >
            برداشت
          </button>
        </div>
      </div>

      {/* ۵. خلاصه ارقام فیلتر شده */}
      <div className="grid grid-cols-2 gap-2">
        <div className="glass-panel rounded-2xl p-2.5 bg-emerald-950/20 border-emerald-500/20">
          <span className="text-[10px] text-emerald-400 font-semibold block">مجموع واریز</span>
          <span className="text-sm font-extrabold text-white block mt-0.5 tabular-nums">
            {Math.round(totalFilteredDeposits / 10000000).toLocaleString('fa-IR')} م.ت
          </span>
        </div>
        <div className="glass-panel rounded-2xl p-2.5 bg-rose-950/20 border-rose-500/20">
          <span className="text-[10px] text-rose-400 font-semibold block">مجموع برداشت</span>
          <span className="text-sm font-extrabold text-white block mt-0.5 tabular-nums">
            {Math.round(totalFilteredWithdrawals / 10000000).toLocaleString('fa-IR')} م.ت
          </span>
        </div>
      </div>

      {/* ۶. لیست تراکنش‌ها */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-slate-400 space-y-3">
            <p className="text-xs">هنوز تراکنشی در این حساب ثبت نشده است.</p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={onAddNew}
                className="px-3.5 py-2 rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-200 text-xs font-bold lg-squish"
              >
                ثبت تراکنش
              </button>
              <button
                type="button"
                onClick={onOpenSms}
                className="px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold lg-squish"
              >
                خواندن پیامک بانکی
              </button>
            </div>
          </div>
        ) : (
          filtered.slice(0, 100).map((t) => {
            const isDeposit = t.deposit > 0;
            return (
              <div
                key={t.id}
                className="glass-panel rounded-2xl p-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      isDeposit ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    {isDeposit ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                  </div>

                  <div className="truncate">
                    <span className="font-bold text-white block truncate">{t.transactionType}</span>
                    <p className="text-[10px] text-slate-400 truncate max-w-[185px]">
                      {t.counterpartyName ? `بنام: ${t.counterpartyName}` : t.description}
                    </p>
                    <span className="text-[9.5px] text-slate-500 block tabular-nums">{t.date}</span>
                  </div>
                </div>

                <div className="text-left shrink-0">
                  <span className={`text-xs font-extrabold block tabular-nums ${isDeposit ? 'text-emerald-400' : 'text-white'}`}>
                    {isDeposit ? '+' : '-'}
                    {(isDeposit ? t.deposit : t.withdrawal).toLocaleString('fa-IR')}
                    <span className="text-[9px] font-normal text-slate-400 mr-1">ریال</span>
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5 tabular-nums">
                    مانده: {Math.round(t.balance / 10).toLocaleString('fa-IR')} ت
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* مدال افزودن کارت بانکی */}
      <AddCardModal
        isOpen={isAddCardOpen}
        onClose={() => setIsAddCardOpen(false)}
        onAddCard={onAddCard}
        ownerName={ownerName}
      />
    </div>
  );
};

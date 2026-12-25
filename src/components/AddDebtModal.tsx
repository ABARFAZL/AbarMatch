import React, { useState } from 'react';
import { DebtItem, DebtType } from '../types';
import { 
  X, 
  Plus, 
  Landmark, 
  CreditCard, 
  FileCheck2, 
  AlertCircle, 
  User, 
  Phone, 
  Calendar,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

interface AddDebtModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (debt: DebtItem) => void;
}

interface ThemeConfig {
  primaryColor: string;
  glowColor: string;
  bgGradient: string;
  borderColor: string;
  btnGradient: string;
  accentText: string;
}

export const AddDebtModal: React.FC<AddDebtModalProps> = ({ isOpen, onClose, onAdd }) => {
  if (!isOpen) return null;

  const [type, setType] = useState<DebtType>('personal_debt');
  const [title, setTitle] = useState('');
  const [counterpartyName, setCounterpartyName] = useState('');
  const [counterpartyPhone, setCounterpartyPhone] = useState('');
  const [totalAmountToman, setTotalAmountToman] = useState('');
  const [remainingAmountToman, setRemainingAmountToman] = useState('');
  const [monthlyPaymentToman, setMonthlyPaymentToman] = useState('');
  const [recipientOrBank, setRecipientOrBank] = useState('');
  const [dueDayOfMonth, setDueDayOfMonth] = useState<number>(15);
  const [dueDate, setDueDate] = useState('1405/09/01');
  const [chequeNumber, setChequeNumber] = useState('');
  const [notes, setNotes] = useState('');

  // تم‌های رنگی داینامیک برای هر دسته تعهد مالی
  const themeMap: Record<DebtType, ThemeConfig> = {
    personal_debt: {
      primaryColor: '#06b6d4',
      glowColor: 'rgba(6, 182, 212, 0.35)',
      bgGradient: 'from-cyan-950/40 via-[#0a0f1d]/90 to-cyan-950/30',
      borderColor: 'border-cyan-500/30',
      btnGradient: 'from-cyan-600 via-teal-600 to-cyan-500',
      accentText: 'text-cyan-400',
    },
    bank_loan: {
      primaryColor: '#f43f5e',
      glowColor: 'rgba(244, 63, 94, 0.35)',
      bgGradient: 'from-rose-950/40 via-[#0a0f1d]/90 to-rose-950/30',
      borderColor: 'border-rose-500/30',
      btnGradient: 'from-rose-600 via-pink-600 to-rose-500',
      accentText: 'text-rose-400',
    },
    installment: {
      primaryColor: '#f59e0b',
      glowColor: 'rgba(245, 158, 11, 0.35)',
      bgGradient: 'from-amber-950/40 via-[#0a0f1d]/90 to-amber-950/30',
      borderColor: 'border-amber-500/30',
      btnGradient: 'from-amber-600 via-yellow-600 to-amber-500',
      accentText: 'text-amber-400',
    },
    cheque_issued: {
      primaryColor: '#a855f7',
      glowColor: 'rgba(168, 85, 247, 0.35)',
      bgGradient: 'from-purple-950/40 via-[#0a0f1d]/90 to-purple-950/30',
      borderColor: 'border-purple-500/30',
      btnGradient: 'from-purple-600 via-indigo-600 to-purple-500',
      accentText: 'text-purple-400',
    },
    cheque_received: {
      primaryColor: '#10b981',
      glowColor: 'rgba(16, 185, 129, 0.35)',
      bgGradient: 'from-emerald-950/40 via-[#0a0f1d]/90 to-emerald-950/30',
      borderColor: 'border-emerald-500/30',
      btnGradient: 'from-emerald-600 via-teal-600 to-emerald-500',
      accentText: 'text-emerald-400',
    },
    promissory: {
      primaryColor: '#3b82f6',
      glowColor: 'rgba(59, 130, 246, 0.35)',
      bgGradient: 'from-blue-950/40 via-[#0a0f1d]/90 to-blue-950/30',
      borderColor: 'border-blue-500/30',
      btnGradient: 'from-blue-600 via-sky-600 to-blue-500',
      accentText: 'text-blue-400',
    },
  };

  const currentTheme = themeMap[type];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const totalRials = (parseInt(totalAmountToman.replace(/,/g, ''), 10) || 0) * 10;
    const remainingRials = remainingAmountToman 
      ? (parseInt(remainingAmountToman.replace(/,/g, ''), 10) || 0) * 10 
      : totalRials;

    if (totalRials <= 0 || !title.trim()) return;

    const newDebt: DebtItem = {
      id: `debt-${Date.now()}`,
      title: title.trim(),
      type,
      totalAmount: totalRials,
      remainingAmount: remainingRials,
      monthlyPayment: monthlyPaymentToman ? (parseInt(monthlyPaymentToman.replace(/,/g, ''), 10) || 0) * 10 : undefined,
      dueDayOfMonth: (type === 'bank_loan' || type === 'installment') ? dueDayOfMonth : undefined,
      dueDate: dueDate.trim() || undefined,
      chequeNumber: (type === 'cheque_issued' || type === 'cheque_received') ? chequeNumber.trim() : undefined,
      recipientOrBank: type === 'personal_debt' 
        ? (counterpartyName.trim() || 'قرض شخصی') 
        : (recipientOrBank.trim() || 'نامشخص'),
      counterpartyName: type === 'personal_debt' ? counterpartyName.trim() : undefined,
      counterpartyPhone: type === 'personal_debt' ? counterpartyPhone.trim() : undefined,
      isPaid: false,
      notes: notes.trim() || undefined,
    };

    onAdd(newDebt);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      
      {/* پنل شیشه‌ای با تم رنگی دینامیک فراگیر */}
      <div 
        className={`glass-panel w-full max-w-md rounded-3xl p-5 border shadow-2xl relative max-h-[90vh] overflow-y-auto transition-all duration-500 ${currentTheme.borderColor}`}
        style={{
          boxShadow: `0 20px 50px -15px ${currentTheme.glowColor}`,
          background: `radial-gradient(circle at top right, ${currentTheme.glowColor} 0%, transparent 60%), rgba(10, 15, 29, 0.85)`
        }}
      >
        
        {/* هدر مدال با رنگ فعال */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <div className="flex items-center gap-2.5">
            <div 
              className="w-9 h-9 rounded-2xl flex items-center justify-center transition-colors duration-300 shadow-md"
              style={{ backgroundColor: `${currentTheme.primaryColor}25`, color: currentTheme.primaryColor }}
            >
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">ثبت تعهد مالی و بدهی</h3>
              <p className="text-[11px] text-slate-400">قرض‌های شخصی، وام‌ها، اقساط، چک و سفته</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          {/* دکمه‌های انتخاب نوع تعهد مالی */}
          <div>
            <label className="block text-slate-300 font-medium mb-1.5">انتخاب نوع تعهد:</label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'personal_debt' as DebtType, label: 'قرض شخصی', icon: User },
                { id: 'bank_loan' as DebtType, label: 'وام بانکی', icon: Landmark },
                { id: 'installment' as DebtType, label: 'قسط خرید کالا', icon: CreditCard },
                { id: 'cheque_issued' as DebtType, label: 'چک صادر شده', icon: FileCheck2 },
                { id: 'cheque_received' as DebtType, label: 'چک دریافتی', icon: FileCheck2 },
                { id: 'promissory' as DebtType, label: 'سفته', icon: AlertCircle },
              ].map(t => {
                const Icon = t.icon;
                const isSelected = type === t.id;
                const tTheme = themeMap[t.id];
                return (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => setType(t.id)}
                    className={`py-2 px-1 rounded-xl border flex flex-col items-center gap-1 transition-all duration-300 ${
                      isSelected 
                        ? 'text-white font-bold shadow-lg scale-102' 
                        : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                    }`}
                    style={isSelected ? {
                      backgroundColor: `${tTheme.primaryColor}30`,
                      borderColor: tTheme.primaryColor,
                      boxShadow: `0 4px 15px ${tTheme.glowColor}`
                    } : {}}
                  >
                    <Icon className="w-4 h-4" style={isSelected ? { color: tTheme.primaryColor } : {}} />
                    <span className="text-[10px]">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* فیلدهای اختصاصی قرض شخصی: نام و شماره تماس طرف مقابل */}
          {type === 'personal_debt' ? (
            <div 
              className="p-3.5 rounded-2xl border space-y-2.5 transition-all duration-300"
              style={{
                backgroundColor: `${currentTheme.primaryColor}12`,
                borderColor: `${currentTheme.primaryColor}30`
              }}
            >
              <span className={`font-bold block ${currentTheme.accentText}`}>
                اطلاعات طرف مقابل قرض شخصی:
              </span>

              <div>
                <label className="block text-slate-300 text-[11px] mb-1">نام و نام خانوادگی طرف حساب:</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                  <input
                    type="text"
                    required
                    placeholder="مثال: آقای علیرضا محمدی"
                    value={counterpartyName}
                    onChange={(e) => setCounterpartyName(e.target.value)}
                    className="w-full bg-[#0a0f1d] border border-white/15 rounded-xl pr-9 pl-3 py-2 text-white focus:outline-none text-xs"
                    style={{ borderColor: `${currentTheme.primaryColor}40` }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 text-[11px] mb-1">شماره تلفن همراه شخص:</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                  <input
                    type="tel"
                    placeholder="09123456789"
                    value={counterpartyPhone}
                    onChange={(e) => setCounterpartyPhone(e.target.value)}
                    className="w-full bg-[#0a0f1d] border border-white/15 rounded-xl pr-9 pl-3 py-2 text-white font-mono text-xs focus:outline-none"
                    style={{ borderColor: `${currentTheme.primaryColor}40` }}
                    dir="ltr"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-slate-300 font-medium mb-1">نام بانک یا فروشگاه:</label>
              <input
                type="text"
                required
                placeholder="مثال: بانک رسالت، دیجی‌کالا، فروشگاه لوازم خانگی..."
                value={recipientOrBank}
                onChange={(e) => setRecipientOrBank(e.target.value)}
                className="w-full bg-[#0a0f1d] border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none text-xs"
              />
            </div>
          )}

          {/* عنوان بدهی */}
          <div>
            <label className="block text-slate-300 font-medium mb-1">عنوان بدهی یا موضوع قرض:</label>
            <input
              type="text"
              required
              placeholder="مثال: وام خودرو، قرض بابت رهن خانه، قسط لپ‌تاپ..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#0a0f1d] border border-white/15 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none text-xs font-semibold"
            />
          </div>

          {/* مبالغ */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-slate-300 font-medium mb-1">مبلغ کل (تومان):</label>
              <input
                type="text"
                required
                placeholder="50,000,000"
                value={totalAmountToman ? parseInt(totalAmountToman.replace(/,/g, ''), 10).toLocaleString('fa-IR') : ''}
                onChange={(e) => setTotalAmountToman(e.target.value.replace(/[^\d]/g, ''))}
                className="w-full bg-[#0a0f1d] border border-white/15 rounded-xl px-3 py-2 text-white font-bold"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">مانده بدهی (تومان):</label>
              <input
                type="text"
                placeholder="خالی = تمام مبلغ"
                value={remainingAmountToman ? parseInt(remainingAmountToman.replace(/,/g, ''), 10).toLocaleString('fa-IR') : ''}
                onChange={(e) => setRemainingAmountToman(e.target.value.replace(/[^\d]/g, ''))}
                className="w-full bg-[#0a0f1d] border border-white/15 rounded-xl px-3 py-2 text-white font-bold"
              />
            </div>
          </div>

          {/* فیلدهای قسط */}
          {(type === 'bank_loan' || type === 'installment') && (
            <div 
              className="p-3 rounded-2xl border grid grid-cols-2 gap-2 transition-all"
              style={{
                backgroundColor: `${currentTheme.primaryColor}12`,
                borderColor: `${currentTheme.primaryColor}30`
              }}
            >
              <div>
                <label className="block text-slate-400 text-[11px] mb-1">مبلغ قسط ماهانه (تومان):</label>
                <input
                  type="text"
                  placeholder="3,500,000"
                  value={monthlyPaymentToman ? parseInt(monthlyPaymentToman.replace(/,/g, ''), 10).toLocaleString('fa-IR') : ''}
                  onChange={(e) => setMonthlyPaymentToman(e.target.value.replace(/[^\d]/g, ''))}
                  className="w-full bg-[#0a0f1d] border border-white/15 rounded-xl px-2.5 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 text-[11px] mb-1">روز سررسید هر ماه:</label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={dueDayOfMonth}
                  onChange={(e) => setDueDayOfMonth(parseInt(e.target.value, 10) || 1)}
                  className="w-full bg-[#0a0f1d] border border-white/15 rounded-xl px-2.5 py-1.5 text-white"
                />
              </div>
            </div>
          )}

          {/* فیلدهای چک صیادی */}
          {(type === 'cheque_issued' || type === 'cheque_received') && (
            <div 
              className="p-3 rounded-2xl border space-y-2 transition-all"
              style={{
                backgroundColor: `${currentTheme.primaryColor}12`,
                borderColor: `${currentTheme.primaryColor}30`
              }}
            >
              <div>
                <label className="block text-slate-400 text-[11px] mb-1">شناسه ۱۶ رقمی صیادی:</label>
                <input
                  type="text"
                  placeholder="140589211048"
                  value={chequeNumber}
                  onChange={(e) => setChequeNumber(e.target.value)}
                  className="w-full bg-[#0a0f1d] border border-white/15 rounded-xl px-2.5 py-1.5 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 text-[11px] mb-1">موعد سررسید نهایی چک:</label>
                <input
                  type="text"
                  placeholder="1405/09/20"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-[#0a0f1d] border border-white/15 rounded-xl px-2.5 py-1.5 text-white font-mono"
                />
              </div>
            </div>
          )}

          {/* دکمه ثبت با گرادیان داینامیک */}
          <div className="pt-2">
            <button
              type="submit"
              className={`w-full py-3 rounded-2xl bg-gradient-to-r ${currentTheme.btnGradient} text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-all`}
              style={{
                boxShadow: `0 8px 25px ${currentTheme.glowColor}`
              }}
            >
              <Plus className="w-4 h-4" />
              <span>ثبت تعهد در سیستم ابرپول</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

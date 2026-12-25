import React from 'react';
import { DebtItem } from '../types';
import { Plus, CheckCircle2, Clock, Landmark, CreditCard, FileCheck2, Trash2 } from 'lucide-react';

interface DebtManagementProps {
  debts: DebtItem[];
  onAddClick: () => void;
  onTogglePaid: (id: string) => void;
  onDeleteDebt: (id: string) => void;
}

export const DebtManagement: React.FC<DebtManagementProps> = ({
  debts,
  onAddClick,
  onTogglePaid,
  onDeleteDebt,
}) => {
  const activeDebts = debts.filter(d => !d.isPaid);
  const paidDebts = debts.filter(d => d.isPaid);

  const totalActiveRemaining = activeDebts.reduce((sum, d) => sum + (d.remainingAmount || 0), 0);
  const totalMonthlyPayments = activeDebts.reduce((sum, d) => sum + (d.monthlyPayment || 0), 0);

  const getTypeBadge = (type: DebtItem['type']) => {
    switch (type) {
      case 'bank_loan': return { label: 'وام بانکی', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
      case 'installment': return { label: 'قسط ماهانه', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
      case 'cheque_issued': return { label: 'چک صادر شده', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' };
      case 'cheque_received': return { label: 'چک دریافتی', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
      case 'promissory': return { label: 'سفته', color: 'bg-sky-500/20 text-sky-300 border-sky-500/30' };
      default: return { label: 'قرض شخصی', color: 'bg-slate-500/20 text-slate-300 border-slate-500/30' };
    }
  };

  return (
    <div className="space-y-4 text-xs">
      
      {/* کارت خلاصه تعهدات و اقساط */}
      <div className="glass-panel rounded-3xl p-4 border-rose-500/20 bg-rose-950/20 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] text-rose-300 font-semibold block">مجموع بدهی‌های باقیمانده</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-2xl font-black text-white tracking-tight">
                {(Math.round(totalActiveRemaining / 10000000)).toLocaleString('fa-IR')}
              </span>
              <span className="text-xs font-bold text-rose-300">میلیون تومان</span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono block">
              {totalActiveRemaining.toLocaleString('fa-IR')} ریال
            </span>
          </div>

          <button
            onClick={onAddClick}
            className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-gradient-to-r from-rose-600 to-pink-600 text-white font-bold text-xs shadow-lg shadow-rose-900/30 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت بدهی جدید</span>
          </button>
        </div>

        {totalMonthlyPayments > 0 && (
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
            <span className="text-slate-300 text-[11px]">مجموع اقساط ماهانه این ماه:</span>
            <span className="font-extrabold text-amber-300 text-xs">
              {(Math.round(totalMonthlyPayments / 10000000)).toLocaleString('fa-IR')} میلیون تومان
            </span>
          </div>
        )}
      </div>

      {/* بخش تعهدات فعال */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300 px-1">
          <span>اقساط و چک‌های در نوبت پرداخت:</span>
          <span className="text-rose-400 font-bold">{activeDebts.length} فقره</span>
        </div>

        {activeDebts.length === 0 ? (
          <div className="glass-panel rounded-2xl p-6 text-center text-slate-400">
            <p>هیچ بدهی یا قسط فعالی ثبت نشده است. تبریک!</p>
          </div>
        ) : (
          activeDebts.map(debt => {
            const badge = getTypeBadge(debt.type);
            const progress = debt.totalAmount > 0 
              ? Math.round(((debt.totalAmount - debt.remainingAmount) / debt.totalAmount) * 100)
              : 0;

            return (
              <div 
                key={debt.id}
                className="glass-panel rounded-2xl p-3.5 space-y-2.5 border-white/10"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="truncate">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-white text-xs">{debt.title}</span>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded-md border ${badge.color}`}>
                        {badge.label}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      طرف حساب: {debt.recipientOrBank}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onTogglePaid(debt.id)}
                      className="px-2 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-semibold flex items-center gap-1 hover:bg-emerald-500/30 active:scale-95 transition-all"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>تسویه شد</span>
                    </button>

                    <button
                      onClick={() => onDeleteDebt(debt.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* پیشرفت اقساط */}
                <div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                    <span>مانده: {(Math.round(debt.remainingAmount / 10000000)).toLocaleString('fa-IR')} م.ت</span>
                    <span>کل وام: {(Math.round(debt.totalAmount / 10000000)).toLocaleString('fa-IR')} م.ت</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div 
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* موعد و مبلغ قسط */}
                <div className="flex items-center justify-between pt-1 border-t border-white/5 text-[11px]">
                  {debt.dueDayOfMonth ? (
                    <span className="text-slate-300 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      روز {debt.dueDayOfMonth} هر ماه
                    </span>
                  ) : debt.dueDate ? (
                    <span className="text-slate-300 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-sky-400" />
                      سررسید: {debt.dueDate}
                    </span>
                  ) : <span />}

                  {debt.monthlyPayment && (
                    <span className="font-bold text-amber-300">
                      قسط: {(Math.round(debt.monthlyPayment / 10000000)).toLocaleString('fa-IR')} م.ت
                    </span>
                  )}
                </div>

                {debt.chequeNumber && (
                  <div className="text-[10px] text-purple-300 font-mono bg-purple-950/30 p-1.5 rounded-lg border border-purple-500/20">
                    شناسه صیاد: {debt.chequeNumber}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* بدهی‌های تسویه‌شده */}
      {paidDebts.length > 0 && (
        <div className="space-y-2 pt-2">
          <span className="text-xs font-bold text-slate-400 block px-1">تسویه شده‌ها ({paidDebts.length}):</span>
          {paidDebts.map(debt => (
            <div 
              key={debt.id}
              className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between text-xs opacity-60"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="line-through text-slate-300">{debt.title}</span>
              </div>
              <button
                onClick={() => onTogglePaid(debt.id)}
                className="text-[10px] text-slate-400 hover:text-white"
              >
                بازگرداندن به فعال
              </button>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

import React from 'react';
import { AssetItem, DebtItem, BankTransaction, FinancialHealthReport, UserAccount } from '../types';
import { BANK_ACCOUNT_SUMMARY } from '../data/accountInfo';
import { CircleAssetChart } from './CircleAssetChart';
import { 
  Wallet, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Camera, 
  MessageSquare, 
  Plus, 
  ShieldCheck, 
  Sparkles, 
  TrendingUp, 
  CreditCard,
  ChevronLeft
} from 'lucide-react';

interface HomeDashboardProps {
  user: UserAccount;
  assets: AssetItem[];
  debts: DebtItem[];
  transactions: BankTransaction[];
  report: FinancialHealthReport;
  onOpenAddAsset: () => void;
  onOpenAddDebt: () => void;
  onOpenReceiptScan: () => void;
  onOpenSmsImport: () => void;
  onOpenCoach: () => void;
  onNavigateToTransactions: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  user,
  assets,
  debts,
  transactions,
  report,
  onOpenAddAsset,
  onOpenAddDebt,
  onOpenReceiptScan,
  onOpenSmsImport,
  onOpenCoach,
  onNavigateToTransactions,
}) => {
  const activeDebtsCount = debts.filter(d => !d.isPaid).length;
  const recentTransactions = transactions.slice(0, 4);

  return (
    <div className="space-y-4 text-xs pb-20">
      
      {/* کارت شیشه‌ای اصلی: مانده حساب و مشخصات بلوبانک */}
      <div className="glass-panel glass-card-neon rounded-3xl p-5 relative overflow-hidden border-indigo-500/30">
        
        {/* نورهای پس‌زمینه کارت */}
        <div className="absolute top-0 -left-10 w-40 h-40 bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 -right-10 w-40 h-40 bg-purple-500/25 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center border border-sky-500/30">
                <Wallet className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] text-slate-300 font-bold block">
                  {BANK_ACCOUNT_SUMMARY.bankName}
                </span>
                <span className="text-[10px] text-slate-400 font-mono tracking-wider">
                  {BANK_ACCOUNT_SUMMARY.shebaNumber.slice(0, 4)}...{BANK_ACCOUNT_SUMMARY.shebaNumber.slice(-4)}
                </span>
              </div>
            </div>

            <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              فعال و متصل
            </span>
          </div>

          {/* مانده حساب */}
          <div>
            <span className="text-[11px] text-slate-400 block font-medium">موجودی نقدی حساب</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-3xl font-black text-white tracking-tight">
                {(Math.round(BANK_ACCOUNT_SUMMARY.currentBalance / 10)).toLocaleString('fa-IR')}
              </span>
              <span className="text-sm font-bold text-amber-300">تومان</span>
            </div>
            <span className="text-[10px] text-slate-400 block font-mono mt-0.5">
              {BANK_ACCOUNT_SUMMARY.currentBalance.toLocaleString('fa-IR')} ریال
            </span>
          </div>

          {/* آمار خلاصه واریز و برداشت ۱ ساله */}
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/10">
            <div className="p-2.5 rounded-2xl bg-white/5 border border-white/5">
              <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-semibold mb-0.5">
                <ArrowDownLeft className="w-3.5 h-3.5" />
                <span>کل واریز ۱ ساله</span>
              </div>
              <span className="text-xs font-black text-white block">
                {(Math.round(BANK_ACCOUNT_SUMMARY.totalDeposits / 10000000)).toLocaleString('fa-IR')} م.ت
              </span>
            </div>

            <div className="p-2.5 rounded-2xl bg-white/5 border border-white/5">
              <div className="flex items-center gap-1 text-[10px] text-rose-400 font-semibold mb-0.5">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>کل برداشت ۱ ساله</span>
              </div>
              <span className="text-xs font-black text-white block">
                {(Math.round(BANK_ACCOUNT_SUMMARY.totalWithdrawals / 10000000)).toLocaleString('fa-IR')} م.ت
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* دکمه‌های اقدام سریع شیشه‌ای (Quick Actions) */}
      <div className="grid grid-cols-4 gap-2">
        <button
          onClick={onOpenReceiptScan}
          className="glass-panel glass-panel-interactive rounded-2xl p-2.5 flex flex-col items-center justify-center gap-1.5 text-center border-sky-500/20 hover:border-sky-500/40"
        >
          <div className="w-9 h-9 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center border border-sky-500/30">
            <Camera className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-bold text-slate-200">اسکن فیش</span>
        </button>

        <button
          onClick={onOpenSmsImport}
          className="glass-panel glass-panel-interactive rounded-2xl p-2.5 flex flex-col items-center justify-center gap-1.5 text-center border-purple-500/20 hover:border-purple-500/40"
        >
          <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-500/30">
            <MessageSquare className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-bold text-slate-200">پیامک بانک</span>
        </button>

        <button
          onClick={onOpenAddAsset}
          className="glass-panel glass-panel-interactive rounded-2xl p-2.5 flex flex-col items-center justify-center gap-1.5 text-center border-amber-500/20 hover:border-amber-500/40"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
            <Plus className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-bold text-slate-200">+ ثبت دارایی</span>
        </button>

        <button
          onClick={onOpenAddDebt}
          className="glass-panel glass-panel-interactive rounded-2xl p-2.5 flex flex-col items-center justify-center gap-1.5 text-center border-rose-500/20 hover:border-rose-500/40"
        >
          <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/30">
            <CreditCard className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-bold text-slate-200">+ ثبت قسط</span>
        </button>
      </div>

      {/* نمودار دایره‌ای ۱۰۰٪ دارایی‌ها */}
      <CircleAssetChart assets={assets} />

      {/* کارت سلامت مالی و کوچ هوشمند */}
      <div 
        onClick={onOpenCoach}
        className="glass-panel glass-panel-interactive rounded-3xl p-4 border-amber-500/20 bg-gradient-to-r from-amber-950/20 via-indigo-950/20 to-pink-950/20 flex items-center justify-between cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Sparkles className="w-5 h-5 animate-spin" style={{ animationDuration: '8s' }} />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-white">امتیاز سلامت مالی:</span>
              <span className="text-xs font-black text-amber-300">{report.score} از ۱۰۰</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-emerald-500/20 text-emerald-300">
                {report.level}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
              {report.adviceList[0] || 'تحلیل و راهکارهای پس‌انداز حساب ۱ ساله شما آماده است.'}
            </p>
          </div>
        </div>

        <ChevronLeft className="w-4 h-4 text-slate-400 shrink-0" />
      </div>

      {/* آخرین تراکنش‌های حساب ۱ ساله */}
      <div className="glass-panel rounded-3xl p-4 border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-white">آخرین تراکنش‌های صورتحساب:</span>
          <button
            onClick={onNavigateToTransactions}
            className="text-[11px] text-sky-400 font-semibold hover:underline flex items-center gap-0.5"
          >
            <span>مشاهده همه (۱۳۵۲)</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2">
          {recentTransactions.map(t => {
            const isDeposit = t.deposit > 0;
            return (
              <div 
                key={t.id}
                className="p-2.5 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between gap-2"
              >
                <div className="truncate">
                  <span className="font-bold text-slate-200 block truncate">{t.transactionType}</span>
                  <span className="text-[10px] text-slate-400 block truncate">
                    {t.counterpartyName ? `بنام ${t.counterpartyName}` : t.description}
                  </span>
                </div>

                <div className="text-left shrink-0">
                  <span className={`text-xs font-black block ${isDeposit ? 'text-emerald-400' : 'text-slate-200'}`}>
                    {isDeposit ? '+' : '-'}
                    {(isDeposit ? t.deposit : t.withdrawal).toLocaleString('fa-IR')}
                    <span className="text-[9px] font-normal text-slate-400 mr-1">ریال</span>
                  </span>
                  <span className="text-[9px] text-slate-500 block">{t.date.split(' ')[0]}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

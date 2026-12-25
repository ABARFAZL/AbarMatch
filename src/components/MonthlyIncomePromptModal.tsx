import React, { useMemo } from 'react';
import { AssetItem } from '../types';
import { BellRing, Check, X } from 'lucide-react';

interface MonthlyIncomePromptModalProps {
  pendingIncomes: AssetItem[];
  allAssets: AssetItem[];
  currentYearMonth: string;
  onConfirm: (incomeAsset: AssetItem, targetAssetId: string) => void;
  onSkipMonth: (incomeAsset: AssetItem) => void;
  onDismissSession: (incomeId: string) => void;
}

function formatMiniToman(rials: number): string {
  const toman = Math.round(rials / 10);
  if (toman >= 1_000_000) return `${(toman / 1_000_000).toFixed(1)} م.ت`;
  return `${toman.toLocaleString('fa-IR')} ت`;
}

export const MonthlyIncomePromptModal: React.FC<MonthlyIncomePromptModalProps> = ({
  pendingIncomes,
  onConfirm,
  onSkipMonth,
  onDismissSession,
}) => {
  const currentIncome = pendingIncomes[0];
  const defaultTargetId = useMemo(
    () => currentIncome?.targetDepositAssetId || '__self__',
    [currentIncome?.id, currentIncome?.targetDepositAssetId]
  );

  if (!currentIncome) return null;

  return (
    <div dir="rtl" className="w-full px-1 pb-1 shrink-0 z-30 animate-fadeIn">
      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-full glass-panel border border-emerald-400/35 bg-emerald-950/35 shadow-sm">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
            <BellRing className="w-3.5 h-3.5" />
          </span>
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-[11px] font-bold text-white truncate max-w-[115px]">
              {currentIncome.name}
            </span>
            <span className="text-[10.5px] font-extrabold text-emerald-300 tabular-nums shrink-0">
              +{formatMiniToman(currentIncome.monthlyPayout || 0)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onConfirm(currentIncome, defaultTargetId)}
            aria-label="تایید واریز"
            title="تایید و افزودن به دارایی"
            className="w-7 h-7 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center justify-center lg-squish"
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
          </button>
          <button
            type="button"
            onClick={() => onSkipMonth(currentIncome)}
            aria-label="رد کردن"
            title="رد کردن این ماه"
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-rose-500/25 text-slate-200 hover:text-rose-200 flex items-center justify-center lg-squish"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDismissSession(currentIncome.id)}
            aria-label="بستن موقت"
            title="بستن موقت"
            className="w-6 h-6 rounded-full bg-white/5 hover:bg-white/15 text-slate-400 flex items-center justify-center text-[10px]"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
};

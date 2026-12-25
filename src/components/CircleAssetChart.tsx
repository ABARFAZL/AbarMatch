import React, { useState } from 'react';
import { AssetItem, AssetCategory } from '../types';
import { 
  Building2, 
  Car, 
  Coins, 
  Wallet, 
  Landmark, 
  FileText, 
  TrendingUp, 
  DollarSign, 
  Briefcase, 
  HandCoins, 
  TrendingDown, 
  CheckCircle2 
} from 'lucide-react';

interface CircleAssetChartProps {
  assets: AssetItem[];
  onSelectCategory?: (category: AssetCategory) => void;
}

interface CategorySlice {
  category: AssetCategory;
  label: string;
  totalValue: number;
  percentage: number;
  color: string;
  gradient: string;
  icon: React.ElementType;
  items: AssetItem[];
}

export const CircleAssetChart: React.FC<CircleAssetChartProps> = ({ assets, onSelectCategory }) => {
  const [selectedCat, setSelectedCat] = useState<AssetCategory | null>(null);

  const totalWealth = assets.reduce((sum, item) => sum + (item.estimatedValue || 0), 0);

  const categoriesConfig: Record<AssetCategory, { label: string; color: string; gradient: string; icon: React.ElementType }> = {
    property: { label: 'املاک و مستغلات', color: '#38bdf8', gradient: 'from-sky-400 to-blue-600', icon: Building2 },
    vehicle: { label: 'وسایل نقلیه (خودرو و موتور)', color: '#c084fc', gradient: 'from-purple-400 to-indigo-600', icon: Car },
    gold: { label: 'طلا و جواهرات', color: '#fbbf24', gradient: 'from-amber-400 to-yellow-600', icon: Coins },
    bank: { label: 'نقدینگی و بانک‌ها', color: '#34d399', gradient: 'from-emerald-400 to-teal-600', icon: Landmark },
    crypto: { label: 'رمز ارز و دیجیتال', color: '#f472b6', gradient: 'from-pink-400 to-rose-600', icon: Wallet },
    stock: { label: 'بورس و صندوق‌ها', color: '#2dd4bf', gradient: 'from-teal-400 to-emerald-600', icon: TrendingUp },
    currency: { label: 'ذخیره ارزی', color: '#a3e635', gradient: 'from-lime-400 to-emerald-600', icon: DollarSign },
    business: { label: 'تجهیزات و مغازه', color: '#fb923c', gradient: 'from-orange-400 to-amber-600', icon: Briefcase },
    contract: { label: 'قرارداد و درآمد ثابت', color: '#818cf8', gradient: 'from-indigo-400 to-purple-600', icon: FileText },
    receivable: { label: 'طلب از دیگران', color: '#60a5fa', gradient: 'from-blue-400 to-indigo-600', icon: HandCoins },
    expenses: { label: 'هزینه‌ها و مخارج', color: '#f43f5e', gradient: 'from-rose-400 to-pink-600', icon: TrendingDown },
    entertainment: { label: 'تفریحات و سرگرمی', color: '#ec4899', gradient: 'from-pink-400 to-fuchsia-600', icon: CheckCircle2 },
    other: { label: 'سایر دارایی‌ها', color: '#94a3b8', gradient: 'from-slate-400 to-slate-600', icon: CheckCircle2 },
  };

  const slices: CategorySlice[] = (Object.keys(categoriesConfig) as AssetCategory[])
    .map((cat) => {
      const catItems = assets.filter(a => a.category === cat);
      const catTotal = catItems.reduce((sum, a) => sum + (a.estimatedValue || 0), 0);
      const percentage = totalWealth > 0 ? (catTotal / totalWealth) * 100 : 0;
      return {
        category: cat,
        label: categoriesConfig[cat].label,
        totalValue: catTotal,
        percentage,
        color: categoriesConfig[cat].color,
        gradient: categoriesConfig[cat].gradient,
        icon: categoriesConfig[cat].icon,
        items: catItems,
      };
    })
    .filter(s => s.totalValue > 0)
    .sort((a, b) => b.totalValue - a.totalValue);

  let accumulatedAngle = 0;
  const radius = 90;
  const strokeWidth = 26;
  const circumference = 2 * Math.PI * radius;

  const activeSlice = selectedCat 
    ? slices.find(s => s.category === selectedCat) || slices[0] 
    : null;

  return (
    <div className="glass-panel rounded-3xl p-5 relative overflow-hidden">
      
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <span>دایره ۱۰۰٪ ثروت و دارایی</span>
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            توزیع سهم تمام اموال، خودروها، املاک و طلا
          </p>
        </div>

        <span className="text-[11px] px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-sky-300 font-medium">
          {slices.length} گروه فعال
        </span>
      </div>

      <div className="flex flex-col items-center justify-center my-2">
        <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
          
          <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 280 280">
            <circle
              cx="140"
              cy="140"
              r="105"
              fill="transparent"
              stroke="rgba(255, 255, 255, 0.06)"
              strokeWidth={strokeWidth}
            />

            {slices.map((slice) => {
              const radius = 105;
              const circumference = 2 * Math.PI * radius;
              const strokeDasharray = `${(slice.percentage * circumference) / 100} ${circumference}`;
              const strokeDashoffset = -((accumulatedAngle * circumference) / 100);
              accumulatedAngle += slice.percentage;

              const isSelected = selectedCat === slice.category;

              return (
                <circle
                  key={slice.category}
                  cx="140"
                  cy="140"
                  r={radius}
                  fill="transparent"
                  stroke={slice.color}
                  strokeWidth={isSelected ? strokeWidth + 6 : strokeWidth}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  className="cursor-pointer transition-all duration-500 hover:opacity-100 opacity-90"
                  style={{
                    filter: isSelected ? `drop-shadow(0 0 16px ${slice.color})` : 'none',
                    transformOrigin: 'center',
                  }}
                  onClick={() => {
                    setSelectedCat(slice.category === selectedCat ? null : slice.category);
                    if (onSelectCategory) onSelectCategory(slice.category);
                  }}
                />
              );
            })}
          </svg>

          <div 
            onClick={() => setSelectedCat(null)}
            className="absolute w-40 h-40 sm:w-44 sm:h-44 rounded-full liquid-glass-lens flex flex-col items-center justify-center text-center p-3 cursor-pointer hover:scale-105 active:scale-95 transition-all duration-300 relative overflow-hidden"
          >
            <div className="liquid-specular" />
            {activeSlice ? (
              <div className="animate-fadeIn">
                <span className="text-[11px] font-semibold text-slate-300 block truncate max-w-[120px]">
                  {activeSlice.label}
                </span>
                <span className="text-xl font-extrabold text-white block my-0.5 tracking-tight">
                  {activeSlice.percentage.toFixed(1).replace('.', '٫')}٪
                </span>
                <span className="text-[10px] text-sky-400 block font-medium">
                  {(Math.round(activeSlice.totalValue / 10000000)).toLocaleString('fa-IR')} م.ت
                </span>
              </div>
            ) : (
              <div>
                <span className="text-[10px] font-medium text-slate-400 block">
                  مجموع کل دارایی
                </span>
                <span className="text-lg font-black text-white block tracking-tight my-0.5">
                  {(Math.round(totalWealth / 10000000)).toLocaleString('fa-IR')}
                </span>
                <span className="text-[11px] font-semibold text-indigo-300 block">
                  میلیون تومان
                </span>
                <span className="text-[9px] text-slate-500 block mt-0.5">
                  ۱۰۰٪ سبد ثروت
                </span>
              </div>
            )}
          </div>

        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-4">
        {slices.map((slice) => {
          const Icon = slice.icon;
          const isSelected = selectedCat === slice.category;

          return (
            <button
              key={slice.category}
              onClick={() => {
                setSelectedCat(isSelected ? null : slice.category);
                if (onSelectCategory) onSelectCategory(slice.category);
              }}
              className={`p-2.5 rounded-2xl border text-right transition-all flex items-center justify-between ${
                isSelected 
                  ? 'bg-white/15 border-white/40 shadow-lg shadow-indigo-500/20 scale-[1.02]' 
                  : 'bg-white/5 border-white/10 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div 
                  className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${slice.color}25`, color: slice.color }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <span className="text-xs font-bold text-slate-200 block truncate">
                    {slice.label}
                  </span>
                  <span className="text-[11px] text-slate-400 block">
                    {(Math.round(slice.totalValue / 10000000)).toLocaleString('fa-IR')} م.ت
                  </span>
                </div>
              </div>

              <span 
                className="text-xs font-black shrink-0 px-2 py-0.5 rounded-lg text-white"
                style={{ backgroundColor: `${slice.color}35` }}
              >
                {slice.percentage.toFixed(0)}٪
              </span>
            </button>
          );
        })}
      </div>

      {activeSlice && (
        <div className="mt-4 pt-3 border-t border-white/10">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-2">
            <span>اقلام ثبت‌شده در {activeSlice.label}:</span>
            <span className="text-sky-400 font-bold">
              {activeSlice.items.length} قلم
            </span>
          </div>

          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {activeSlice.items.map(item => (
              <div 
                key={item.id}
                className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/5 text-xs"
              >
                <div className="truncate">
                  <span className="font-bold text-white block truncate">{item.name}</span>
                  {item.model && (
                    <span className="text-[10px] text-slate-400 block">مدل: {item.model}</span>
                  )}
                </div>
                <span className="font-extrabold text-amber-300 shrink-0">
                  {(Math.round(item.estimatedValue / 10000000)).toLocaleString('fa-IR')} م.ت
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

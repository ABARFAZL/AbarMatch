import React, { useState } from 'react';
import { AssetItem, AssetCategory } from '../types';
import { getOwnershipConfig } from '../utils/ownership';
import { Plus, Trash2, Car, Building2, Coins, Landmark, FileText, Wallet, TrendingUp, DollarSign, Briefcase, HandCoins, Package } from 'lucide-react';

interface AssetManagementProps {
  assets: AssetItem[];
  onAddClick: () => void;
  onDeleteAsset: (id: string) => void;
}

export const AssetManagement: React.FC<AssetManagementProps> = ({
  assets,
  onAddClick,
  onDeleteAsset,
}) => {
  const [activeFilter, setActiveFilter] = useState<AssetCategory | 'all'>('all');

  const filteredAssets = activeFilter === 'all' 
    ? assets 
    : assets.filter(a => a.category === activeFilter);

  const totalValue = filteredAssets.reduce((sum, a) => sum + (a.estimatedValue || 0), 0);

  const getCategoryIcon = (cat: AssetCategory) => {
    switch (cat) {
      case 'vehicle': return Car;
      case 'property': return Building2;
      case 'gold': return Coins;
      case 'bank': return Landmark;
      case 'crypto': return Wallet;
      case 'contract': return FileText;
      case 'stock': return TrendingUp;
      case 'currency': return DollarSign;
      case 'business': return Briefcase;
      case 'receivable': return HandCoins;
      default: return Package;
    }
  };

  const getCategoryBadge = (cat: AssetCategory) => {
    switch (cat) {
      case 'vehicle': return { label: 'وسیله نقلیه', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' };
      case 'property': return { label: 'املاک', color: 'bg-sky-500/20 text-sky-300 border-sky-500/30' };
      case 'gold': return { label: 'طلا، سکه و فلزات', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
      case 'bank': return { label: 'حساب بانکی', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
      case 'crypto': return { label: 'رمزارز', color: 'bg-pink-500/20 text-pink-300 border-pink-500/30' };
      case 'contract': return { label: 'درآمد / قرارداد', color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' };
      case 'stock': return { label: 'بورس و صندوق', color: 'bg-teal-500/20 text-teal-300 border-teal-500/30' };
      case 'currency': return { label: 'ارز خارجی', color: 'bg-lime-500/20 text-lime-300 border-lime-500/30' };
      case 'business': return { label: 'کسب‌وکار و ابزار', color: 'bg-orange-500/20 text-orange-300 border-orange-500/30' };
      case 'receivable': return { label: 'طلب و چک', color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' };
      default: return { label: 'سایر اموال', color: 'bg-slate-500/20 text-slate-300 border-slate-500/30' };
    }
  };

  return (
    <div className="space-y-4 text-xs">
      
      {/* هدر و ارزش مجموع دارایی‌های انتخابی */}
      <div className="glass-panel rounded-3xl p-4 flex items-center justify-between border-white/10">
        <div>
          <span className="text-[11px] text-slate-400 block font-medium">ارزش کل دارایی‌های این بخش</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-xl font-black text-white tracking-tight">
              {(Math.round(totalValue / 10000000)).toLocaleString('fa-IR')}
            </span>
            <span className="text-xs font-bold text-amber-300">میلیون تومان</span>
          </div>
          <span className="text-[10px] text-slate-500 block font-mono">
            {totalValue.toLocaleString('fa-IR')} ریال
          </span>
        </div>

        <button
          onClick={onAddClick}
          className="flex items-center gap-1.5 px-3 py-2 rounded-2xl glass-button text-white font-bold text-xs shadow-lg active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن دارایی</span>
        </button>
      </div>

      {/* تب‌های دسته‌بندی */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'all' as const, label: 'همه اموال' },
          { id: 'property' as const, label: 'املاک' },
          { id: 'gold' as const, label: 'طلا، سکه و فلزات' },
          { id: 'vehicle' as const, label: 'ماشین و موتور' },
          { id: 'bank' as const, label: 'حساب بانکی' },
          { id: 'crypto' as const, label: 'رمزارز' },
          { id: 'contract' as const, label: 'درآمد ماهانه' },
          { id: 'business' as const, label: 'کسب‌وکار' },
          { id: 'stock' as const, label: 'بورس' },
          { id: 'currency' as const, label: 'ارز' },
          { id: 'receivable' as const, label: 'طلب و چک' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id)}
            className={`px-3 py-1.5 rounded-xl text-[11px] whitespace-nowrap transition-all ${
              activeFilter === tab.id
                ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/30'
                : 'bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* لیست دارایی‌ها */}
      <div className="space-y-2.5">
        {filteredAssets.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-slate-400">
            <p>دارایی ثبت‌شده‌ای در این دسته‌بندی وجود ندارد.</p>
          </div>
        ) : (
          filteredAssets.map(asset => {
            const Icon = getCategoryIcon(asset.category);
            const badge = getCategoryBadge(asset.category);
            const ownCfg = getOwnershipConfig(asset.ownership);

            return (
              <div 
                key={asset.id}
                className="glass-panel glass-panel-interactive rounded-2xl p-3.5 space-y-2 border-white/10 relative group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-white">
                      <Icon className="w-4 h-4 text-sky-400" />
                    </div>
                    <div className="truncate">
                      <span className="font-bold text-white text-xs block truncate">{asset.name}</span>
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className={`text-[9px] px-1.5 py-0.2 rounded-md border ${badge.color}`}>
                          {badge.label}
                        </span>
                        <span
                          className="text-[9px] px-1.5 py-0.2 rounded-md border font-bold"
                          style={{ backgroundColor: ownCfg.bgTint, borderColor: ownCfg.borderTint, color: ownCfg.color }}
                        >
                          {ownCfg.shortLabel}
                        </span>
                        {asset.year && (
                          <span className="text-[10px] text-slate-400">مدل {asset.year}</span>
                        )}
                        {asset.propertyAreaM2 && (
                          <span className="text-[10px] text-slate-400">{asset.propertyAreaM2} مترمربع</span>
                        )}
                        {asset.goldGrams && (
                          <span className="text-[10px] text-slate-400">{asset.goldGrams} گرم {asset.goldCarat} عیار</span>
                        )}
                        {asset.cryptoSymbol && asset.cryptoAmount !== undefined && (
                          <span className="text-[10px] text-pink-300 font-mono">{asset.cryptoAmount} {asset.cryptoSymbol}</span>
                        )}
                        {asset.monthlyPayout && asset.monthlyPayout > 0 && (
                          <span className="text-[10px] text-emerald-300">+{Math.round(asset.monthlyPayout / 10000000).toLocaleString('fa-IR')} م.ت/ماه</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteAsset(asset.id)}
                    className="p-1.5 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition-colors"
                    title="حذف دارایی"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* ارزش روز و توضیحات */}
                <div className="flex items-center justify-between pt-2 border-t border-white/5">
                  <div className="truncate max-w-[180px]">
                    <p className="text-[10px] text-slate-400 truncate">
                      {asset.description || 'بدون توضیحات تکمیلی'}
                    </p>
                  </div>

                  <div className="text-left shrink-0">
                    <span className="text-sm font-black text-amber-300 block">
                      {(Math.round(asset.estimatedValue / 10000000)).toLocaleString('fa-IR')}
                      <span className="text-[10px] font-normal text-slate-400 mr-1">میلیون تومان</span>
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};

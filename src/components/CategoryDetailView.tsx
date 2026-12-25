import React from 'react';
import { AssetItem, AssetCategory, BankTransaction } from '../types';
import { getOwnershipConfig } from '../utils/ownership';
import { 
  ArrowRight, 
  Plus, 
  Trash2, 
  Car, 
  Building2, 
  Coins, 
  Landmark, 
  FileText, 
  TrendingUp, 
  Briefcase, 
  DollarSign, 
  ShoppingBag,
  Wifi,
  Smartphone,
  Receipt
} from 'lucide-react';

interface CategoryDetailViewProps {
  category: AssetCategory;
  assets: AssetItem[];
  transactions: BankTransaction[];
  onBack: () => void;
  onAddClick: (category: AssetCategory) => void;
  onDeleteAsset: (id: string) => void;
}

export const CategoryDetailView: React.FC<CategoryDetailViewProps> = ({
  category,
  assets,
  transactions,
  onBack,
  onAddClick,
  onDeleteAsset,
}) => {
  const isExpenses = category === 'expenses';

  // اگر بخش هزینه‌ها باشد، از تراکنش‌ها تفکیک می‌کنیم
  const expenseCategories = [
    { id: 'خرید فروشگاهی', label: 'خرج‌های خانه و خوراک', icon: ShoppingBag, color: '#f43f5e' },
    { id: 'خرید اینترنتی', label: 'خریدهای اینترنتی و ملزومات', icon: Receipt, color: '#ec4899' },
    { id: 'بسته اینترنت', label: 'خرج اینترنت', icon: Wifi, color: '#38bdf8' },
    { id: 'شارژ سیم‌کارت', label: 'شارژ خطوط', icon: Smartphone, color: '#a855f7' },
    { id: 'کارمزد بانکی', label: 'کارمزدهای بانکی', icon: Landmark, color: '#94a3b8' },
    { id: 'خدمات خودرو و خلافی', label: 'خرج خودرو و استهلاک', icon: Car, color: '#fb923c' },
  ];

  // اقلام این دسته دارایی
  const categoryAssets = assets.filter(a => a.category === category);
  const totalCategoryValue = categoryAssets.reduce((sum, a) => sum + (a.estimatedValue || 0), 0);

  // محاسبه کل خرج‌ها اگر بخش هزینه‌ها انتخاب شده باشد
  const totalExpenses = transactions.reduce((sum, t) => sum + (t.withdrawal || 0), 0);

  const getCategoryTitle = (cat: AssetCategory) => {
    switch (cat) {
      case 'vehicle': return 'وسایل نقلیه (خودروها و موتورها)';
      case 'property': return 'املاک، مسکن و زمین‌ها';
      case 'gold': return 'طلا، سکه و فلزات گرانبها';
      case 'bank': return 'حساب‌های بانکی و نقدینگی';
      case 'crypto': return 'کیف‌پول‌های رمزارز و دیجیتال';
      case 'stock': return 'بورس و صندوق‌های سرمایه‌گذاری';
      case 'currency': return 'ارزهای خارجی (دلار، یورو)';
      case 'business': return 'تجهیزات کاری، مغازه و اداری';
      case 'contract': return 'درآمدها، شغل و قراردادهای ماهانه';
      case 'receivable': return 'طلب از دیگران و چک‌های دریافتی';
      case 'expenses': return 'تحلیل چندلایه خرج‌ها و هزینه‌ها';
      default: return 'لوازم شخصی و سایر دارایی‌ها';
    }
  };

  return (
    <div className="space-y-4 text-xs animate-fadeIn pb-20">
      
      {/* نوار ناوبری بالای لایه دوم */}
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <button
          onClick={onBack}
          aria-label="بازگشت"
          className="w-8 h-8 rounded-full bg-white/5 border border-white/10 hover:bg-white/15 text-slate-300 hover:text-white flex items-center justify-center transition-all active:scale-90 shadow-sm"
        >
          <ArrowRight className="w-4 h-4 stroke-[2.2]" />
        </button>

        <button
          onClick={() => onAddClick(category)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-xs shadow-md active:scale-95 transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>+ ثبت در این بخش</span>
        </button>
      </div>

      {/* کارت سربرگ لایه دوم */}
      <div className="glass-panel rounded-3xl p-4 border-indigo-500/20 space-y-1">
        <span className="text-[11px] text-slate-400 font-medium">لایه‌بندی اختصاصی:</span>
        <h3 className="text-base font-extrabold text-white">{getCategoryTitle(category)}</h3>
        <div className="flex items-baseline gap-1 mt-1">
          <span className="text-2xl font-black text-amber-300">
            {isExpenses 
              ? (Math.round(totalExpenses / 10000000)).toLocaleString('fa-IR')
              : (Math.round(totalCategoryValue / 10000000)).toLocaleString('fa-IR')}
          </span>
          <span className="text-xs font-bold text-slate-300">میلیون تومان</span>
        </div>
      </div>

      {/* اگر بخش دارایی باشد */}
      {!isExpenses ? (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1 text-slate-300 text-xs font-semibold">
            <span>اقلام ثبت‌شده در این دایره:</span>
            <span className="text-sky-400 font-bold">{categoryAssets.length} مورد</span>
          </div>

          {categoryAssets.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center text-slate-400">
              <p>موردی در این دسته ثبت نشده است.</p>
              <button
                onClick={() => onAddClick(category)}
                className="mt-3 px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs"
              >
                + افزودن اولین مورد
              </button>
            </div>
          ) : (
            categoryAssets.map(item => {
              const share = totalCategoryValue > 0 ? (item.estimatedValue / totalCategoryValue) * 100 : 0;
              const ownCfg = getOwnershipConfig(item.ownership);
              return (
                <div 
                  key={item.id}
                  className="glass-panel glass-panel-interactive rounded-2xl p-3.5 space-y-2 border-white/10"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="truncate">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white text-xs block truncate">{item.name}</span>
                        <span
                          className="text-[9px] font-bold px-1.5 py-0.2 rounded-md border shrink-0"
                          style={{ backgroundColor: ownCfg.bgTint, borderColor: ownCfg.borderTint, color: ownCfg.color }}
                        >
                          {ownCfg.shortLabel}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-slate-400">
                        {item.model && <span>مدل: {item.model}</span>}
                        {item.year && <span>سال {item.year}</span>}
                        {item.mileageKm !== undefined && <span>{item.mileageKm.toLocaleString('fa-IR')} کیلومتر</span>}
                        {item.propertyAreaM2 && <span>{item.propertyAreaM2} متری</span>}
                        {item.city && <span>در {item.city}</span>}
                        {item.goldGrams && <span>{item.goldGrams} گرم</span>}
                        {item.coinCount && <span>{item.coinCount} سکه</span>}
                        {item.cryptoSymbol && item.cryptoAmount !== undefined && (
                          <span className="font-mono text-pink-300">{item.cryptoAmount} {item.cryptoSymbol}</span>
                        )}
                        {item.monthlyPayout && item.monthlyPayout > 0 && (
                          <span className="text-emerald-300">+{Math.round(item.monthlyPayout / 10000000).toLocaleString('fa-IR')} م.ت/ماه</span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => onDeleteAsset(item.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5"
                      title="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* نوار سهم در این دسته */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>سهم در این دسته: {share.toFixed(0)}٪</span>
                      <span className="font-bold text-amber-300">
                        {(Math.round(item.estimatedValue / 10000000)).toLocaleString('fa-IR')} م.ت
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div 
                        className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-500"
                        style={{ width: `${share}%` }}
                      />
                    </div>
                  </div>

                  {item.description && (
                    <p className="text-[10px] text-slate-400 pt-1 border-t border-white/5 truncate">
                      {item.description}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* اگر بخش هزینه‌ها و خرج‌ها باشد */
        <div className="space-y-2.5">
          <span className="text-xs font-bold text-slate-300 block px-1">تفکیک مخارج یک‌ساله حساب:</span>

          {expenseCategories.map(exp => {
            const expTotal = transactions
              .filter(t => t.categoryLabel === exp.id)
              .reduce((sum, t) => sum + t.withdrawal, 0);

            const expShare = totalExpenses > 0 ? (expTotal / totalExpenses) * 100 : 0;
            const Icon = exp.icon;

            return (
              <div 
                key={exp.id}
                className="glass-panel rounded-2xl p-3.5 space-y-2 border-white/10"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${exp.color}20`, color: exp.color }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-bold text-white text-xs block">{exp.label}</span>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {expTotal.toLocaleString('fa-IR')} ریال
                      </span>
                    </div>
                  </div>

                  <span className="font-extrabold text-amber-300 text-xs">
                    {(Math.round(expTotal / 10000000)).toLocaleString('fa-IR')} م.ت
                  </span>
                </div>

                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div 
                    className="h-full rounded-full"
                    style={{ width: `${expShare}%`, backgroundColor: exp.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Check,
  Circle,
  Edit2,
  Trash2,
  Compass,
  Car,
  Home,
  Coins,
  Briefcase,
  Smartphone,
  Plane,
  Sofa,
  CreditCard,
  HelpCircle,
} from 'lucide-react';
import { FuturePurchaseItem, LifeDimension, AssetItem } from '../types';
import { AddFuturePurchaseModal } from './AddFuturePurchaseModal';
import { DivarLogo, VehicleBrandLogo } from './BrandVisuals';
import { getVehicleExternalLinks, getPropertyDivarUrl } from '../utils/externalLinks';

interface FuturePurchasesTabProps {
  futurePurchases: FuturePurchaseItem[];
  assets: AssetItem[];
  onAddPurchase: (item: Omit<FuturePurchaseItem, 'id' | 'orderNumber' | 'createdAt'>) => void;
  onUpdatePurchase: (item: FuturePurchaseItem) => void;
  onDeletePurchase: (id: string) => void;
  onToggleAchieved: (id: string) => void;
  onConvertToAsset?: (purchase: FuturePurchaseItem) => void;
  onBack?: () => void;
}

const DIMENSION_ICONS: {
  id: LifeDimension;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  borderColor: string;
}[] = [
  { id: 'vehicle', label: 'خودرو و موتور', icon: Car, color: 'text-sky-400', bgColor: 'bg-sky-500/10', borderColor: 'border-sky-400/30' },
  { id: 'property', label: 'مسکن', icon: Home, color: 'text-purple-400', bgColor: 'bg-purple-500/10', borderColor: 'border-purple-400/30' },
  { id: 'gold', label: 'طلا', icon: Coins, color: 'text-amber-400', bgColor: 'bg-amber-500/10', borderColor: 'border-amber-400/30' },
  { id: 'business', label: 'کسب‌وکار', icon: Briefcase, color: 'text-indigo-400', bgColor: 'bg-indigo-500/10', borderColor: 'border-indigo-400/30' },
  { id: 'digital', label: 'دیجیتال', icon: Smartphone, color: 'text-cyan-400', bgColor: 'bg-cyan-500/10', borderColor: 'border-cyan-400/30' },
  { id: 'lifestyle', label: 'سفر و تفریح', icon: Plane, color: 'text-pink-400', bgColor: 'bg-pink-500/10', borderColor: 'border-pink-400/30' },
  { id: 'home_comfort', label: 'خانه', icon: Sofa, color: 'text-rose-400', bgColor: 'bg-rose-500/10', borderColor: 'border-rose-400/30' },
  { id: 'debt_freedom', label: 'تسویه بدهی', icon: CreditCard, color: 'text-emerald-400', bgColor: 'bg-emerald-500/10', borderColor: 'border-emerald-400/30' },
  { id: 'other', label: 'سایر', icon: HelpCircle, color: 'text-slate-300', bgColor: 'bg-slate-500/10', borderColor: 'border-slate-400/30' },
];

export const FuturePurchasesTab: React.FC<FuturePurchasesTabProps> = ({
  futurePurchases,
  onAddPurchase,
  onUpdatePurchase,
  onDeletePurchase,
  onToggleAchieved,
}) => {
  const [selectedDimension, setSelectedDimension] = useState<LifeDimension | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FuturePurchaseItem | null>(null);

  const totalCount = futurePurchases.length;
  const totalTargetCost = futurePurchases.reduce((sum, p) => sum + (p.estimatedCost || 0), 0);

  const filteredList = useMemo(() => {
    return futurePurchases
      .filter((item) => {
        if (selectedDimension !== 'all' && item.dimension !== selectedDimension) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchesTitle = item.title.toLowerCase().includes(q);
          const matchesNote = item.motivationNote?.toLowerCase().includes(q);
          if (!matchesTitle && !matchesNote) return false;
        }
        return true;
      })
      .sort((a, b) => a.orderNumber - b.orderNumber);
  }, [futurePurchases, selectedDimension, searchQuery]);

  const formatTomanCompact = (amountRials: number) => {
    const toman = Math.round(amountRials / 10);
    if (toman >= 1_000_000_000) {
      return `${(toman / 1_000_000_000).toLocaleString('fa-IR', { maximumFractionDigits: 1 })} میلیارد ت`;
    }
    if (toman >= 1_000_000) {
      return `${(toman / 1_000_000).toLocaleString('fa-IR', { maximumFractionDigits: 0 })} م.ت`;
    }
    return `${toman.toLocaleString('fa-IR')} ت`;
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: FuturePurchaseItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleSaveModal = (
    data: Omit<FuturePurchaseItem, 'id' | 'orderNumber' | 'createdAt'>,
    editId?: string
  ) => {
    if (editId && editingItem) {
      onUpdatePurchase({ ...editingItem, ...data });
    } else {
      onAddPurchase(data);
    }
  };

  return (
    <div className="space-y-3 animate-fadeIn select-none pb-4">
      {/* نوار خلاصه و تک‌دکمه واضح افزودن هدف */}
      <div className="glass-panel rounded-2xl p-3 border border-amber-400/25 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/35 flex items-center justify-center text-amber-300 shrink-0">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-bold text-white block">
              {totalCount.toLocaleString('fa-IR')} هدف آینده
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">
              برآورد کل: {formatTomanCompact(totalTargetCost)}
            </span>
          </div>
        </div>

        <button
          onClick={handleOpenAdd}
          className="h-9 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 lg-squish shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن هدف</span>
        </button>
      </div>

      {/* جستجو + دسته‌بندی سریع */}
      {totalCount > 0 && (
        <div className="space-y-2">
          <div className="relative h-9">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو در اهداف..."
              className="w-full h-full pl-3 pr-8 rounded-xl bg-white/5 border border-white/10 focus:border-amber-400 text-xs text-white placeholder:text-slate-500 outline-none"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              onClick={() => setSelectedDimension('all')}
              className={`h-8 px-3 rounded-xl text-[11px] font-bold whitespace-nowrap border shrink-0 lg-squish ${
                selectedDimension === 'all'
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-white/5 text-slate-300 border-white/10'
              }`}
            >
              همه ({totalCount.toLocaleString('fa-IR')})
            </button>
            {DIMENSION_ICONS.map((dim) => {
              const count = futurePurchases.filter((p) => p.dimension === dim.id).length;
              if (count === 0 && selectedDimension !== dim.id) return null;
              const Icon = dim.icon;
              return (
                <button
                  key={dim.id}
                  onClick={() => setSelectedDimension(dim.id)}
                  className={`h-8 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap border flex items-center gap-1.5 shrink-0 lg-squish ${
                    selectedDimension === dim.id
                      ? `${dim.bgColor} ${dim.borderColor} text-white`
                      : 'bg-white/5 text-slate-300 border-white/10'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${dim.color}`} />
                  <span>{dim.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* فهرست کارت‌های هدف */}
      <div className="space-y-2">
        {filteredList.length === 0 ? (
          <div className="p-8 text-center rounded-2xl glass-panel border border-white/10 space-y-2.5">
            <Compass className="w-8 h-8 text-amber-400/50 mx-auto" />
            <p className="text-xs text-slate-300">هنوز هدفی ثبت نشده است</p>
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 rounded-xl bg-amber-400/20 text-amber-200 border border-amber-400/35 text-xs font-bold inline-flex items-center gap-1.5 lg-squish"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>افزودن هدف</span>
            </button>
          </div>
        ) : (
          filteredList.map((item) => {
            const dimMeta = DIMENSION_ICONS.find((d) => d.id === item.dimension) || DIMENSION_ICONS[0];
            const DimIcon = dimMeta.icon;
            const progress =
              item.estimatedCost > 0
                ? Math.min(100, Math.round(((item.currentSaved || 0) / item.estimatedCost) * 100))
                : 0;
            const isAchieved = item.isAchieved;

            const isVehicle = item.dimension === 'vehicle';
            const isProperty = item.dimension === 'property';
            const vehicleLinks = isVehicle
              ? getVehicleExternalLinks({
                  name: item.title,
                  brand: '',
                  vehicleType:
                    item.title.includes('موتور') || item.title.includes('وسپا')
                      ? 'motor_street'
                      : 'car_sedan',
                })
              : null;

            return (
              <div
                key={item.id}
                className={`rounded-2xl p-3 border backdrop-blur-xl transition-all ${
                  isAchieved
                    ? 'border-emerald-500/35 bg-emerald-950/20'
                    : 'border-white/12 bg-white/5'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div
                      className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${dimMeta.bgColor} ${dimMeta.borderColor}`}
                    >
                      {isVehicle ? (
                        <VehicleBrandLogo name={item.title} className="w-4 h-4 text-sky-300" />
                      ) : (
                        <DimIcon className={`w-4 h-4 ${dimMeta.color}`} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3
                        className={`text-xs font-bold truncate ${
                          isAchieved ? 'text-slate-400 line-through' : 'text-white'
                        }`}
                      >
                        {item.title}
                      </h3>
                      <div className="flex items-center gap-2 text-[10.5px] text-slate-400 mt-0.5 tabular-nums">
                        <span className="text-amber-300 font-bold">
                          {formatTomanCompact(item.estimatedCost)}
                        </span>
                        <span>• {progress.toLocaleString('fa-IR')}٪ آماده</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {/* حفظ قانون لوگوی دیوار در بخش آینده برای خودرو و مسکن */}
                    {isVehicle && vehicleLinks && (
                      <a
                        href={vehicleLinks.divarUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="مشاهده در دیوار"
                        className="w-7 h-7 rounded-lg bg-[#A62626]/20 border border-[#A62626]/45 flex items-center justify-center lg-squish"
                      >
                        <DivarLogo className="w-4 h-4" />
                      </a>
                    )}
                    {isProperty && (
                      <a
                        href={getPropertyDivarUrl('', '')}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="مشاهده در دیوار"
                        className="w-7 h-7 rounded-lg bg-[#A62626]/20 border border-[#A62626]/45 flex items-center justify-center lg-squish"
                      >
                        <DivarLogo className="w-4 h-4" />
                      </a>
                    )}

                    <button
                      onClick={() => onToggleAchieved(item.id)}
                      className={`w-7 h-7 rounded-lg border flex items-center justify-center lg-squish ${
                        isAchieved
                          ? 'bg-emerald-500/25 text-emerald-300 border-emerald-400/50'
                          : 'bg-white/5 text-slate-400 border-white/10'
                      }`}
                      title="تغییر وضعیت انجام"
                    >
                      {isAchieved ? <Check className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="w-7 h-7 rounded-lg bg-white/5 text-slate-300 border border-white/10 flex items-center justify-center lg-squish"
                      title="ویرایش"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>

                    <button
                      onClick={() => onDeletePurchase(item.id)}
                      className="w-7 h-7 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-white/10 flex items-center justify-center lg-squish"
                      title="حذف"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <AddFuturePurchaseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveModal}
        editingItem={editingItem}
        totalExistingCount={totalCount}
      />
    </div>
  );
};

import React, { useState, useEffect, useMemo } from 'react';
import {
  AssetItem,
  AssetCategory,
  AssetOwnership,
  FuturePurchaseItem,
  DebtItem,
  PreciousMetalSubType,
  CoinType,
  IncomeSourceType,
} from '../types';
import {
  ASSET_CATEGORIES_CATALOG,
  PRECIOUS_SUBTYPE_OPTIONS,
  COIN_OPTIONS,
  CRYPTO_COIN_OPTIONS,
  INCOME_SOURCE_OPTIONS,
  FOREIGN_CURRENCY_OPTIONS,
  VEHICLE_HIERARCHY_CATALOG,
  VehicleKind,
} from '../data/assetCatalog';
import {
  OWNERSHIP_TREE,
  OwnershipTreeNode,
  requiresOwnership,
  getCurrentPersianDate,
  getOwnershipConfig,
} from '../utils/ownership';
import { CATEGORY_CONFIG } from './OrbitalAssetCircle';
import {
  X,
  Search,
  Target,
  Wallet,
  Receipt,
  ChevronLeft,
  ArrowLeft,
  Plus,
  CheckCircle2,
  Trash2,
} from 'lucide-react';

interface AddAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (asset: Omit<AssetItem, 'id' | 'createdAt'>) => void;
  onAddFuturePurchase?: (purchase: Omit<FuturePurchaseItem, 'id' | 'createdAt'>) => void;
  onAddDebt?: (debt: Omit<DebtItem, 'id' | 'createdAt'>) => void;
  onBatchComplete?: (count: number) => void;
  existingAssets?: AssetItem[];
  defaultCategory?: AssetCategory;
  isCategoryLocked?: boolean;
}

type DraftTargetMode = 'asset' | 'future' | 'debt';

interface DraftStagedItem {
  draftId: string;
  mode: DraftTargetMode;
  category: AssetCategory;
  title: string;
  amountRials: number;
  purchasePriceRials: number;
  subtitle: string;
  assetPayload: Omit<AssetItem, 'id' | 'createdAt'>;
  recipientLabel: string;
  note?: string;
}

function formatTomanShort(rials: number): string {
  const toman = Math.round(rials / 10);
  if (toman >= 1_000_000_000) return `${(toman / 1_000_000_000).toFixed(2)} میلیارد تومان`;
  if (toman >= 1_000_000) return `${(toman / 1_000_000).toFixed(1)} میلیون تومان`;
  return `${toman.toLocaleString('fa-IR')} تومان`;
}

export const AddAssetModal: React.FC<AddAssetModalProps> = ({
  isOpen,
  onClose,
  onAdd,
  onAddFuturePurchase,
  onAddDebt,
  onBatchComplete,
  defaultCategory,
  isCategoryLocked = false,
}) => {
  const [step, setStep] = useState<'form' | 'summary'>('form');
  const [draftQueue, setDraftQueue] = useState<DraftStagedItem[]>([]);

  const [category, setCategory] = useState<AssetCategory>(defaultCategory || 'property');
  const [name, setName] = useState('');
  const [amountToman, setAmountToman] = useState('');
  const [purchasePriceToman, setPurchasePriceToman] = useState('');
  const [note, setNote] = useState('');

  // مالکیت درختی
  const [selectedRootOwn, setSelectedRootOwn] = useState<OwnershipTreeNode | null>(OWNERSHIP_TREE[0]);
  const [selectedMidOwn, setSelectedMidOwn] = useState<OwnershipTreeNode | null>(null);
  const [selectedLeafOwn, setSelectedLeafOwn] = useState<OwnershipTreeNode | null>(null);

  // وسیله نقلیه سلسله‌مراتبی
  const [vehicleKind, setVehicleKind] = useState<VehicleKind>('car');
  const [vehicleCountryId, setVehicleCountryId] = useState<string>('iran');
  const [vehicleBrandId, setVehicleBrandId] = useState<string>('');
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [vehicleYear, setVehicleYear] = useState('1402');

  // طلا، سکه و فلزات
  const [preciousSubType, setPreciousSubType] = useState<PreciousMetalSubType>('melted_gold');
  const [coinType, setCoinType] = useState<CoinType>('emami');
  const [coinCount, setCoinCount] = useState('1');
  const [goldWeightGrams, setGoldWeightGrams] = useState('');
  const [goldKarat, setGoldKarat] = useState<'18' | '24'>('18');
  const [otherMetalName, setOtherMetalName] = useState('');

  // کسب‌وکار و درآمد
  const [incomeType, setIncomeType] = useState<IncomeSourceType>('salary');
  const [businessName, setBusinessName] = useState('');
  const [monthlyPayoutToman, setMonthlyPayoutToman] = useState('');
  const [payoutDay, setPayoutDay] = useState('1');
  const [autoMonthly, setAutoMonthly] = useState(true);

  // رمزارز و ارز
  const [cryptoSymbol, setCryptoSymbol] = useState('BTC');
  const [cryptoAmount, setCryptoAmount] = useState('');
  const [currencyCode, setCurrencyCode] = useState('USD');
  const [currencyAmount, setCurrencyAmount] = useState('');

  const resetFormFields = (keepCategory?: AssetCategory) => {
    setCategory(keepCategory || defaultCategory || 'property');
    setName('');
    setAmountToman('');
    setPurchasePriceToman('');
    setNote('');
    setSelectedRootOwn(OWNERSHIP_TREE[0]);
    setSelectedMidOwn(null);
    setSelectedLeafOwn(null);
    setVehicleSearch('');
    setCoinCount('1');
    setGoldWeightGrams('');
    setOtherMetalName('');
    setBusinessName('');
    setMonthlyPayoutToman('');
    setCryptoAmount('');
    setCurrencyAmount('');
  };

  useEffect(() => {
    if (isOpen) {
      setStep('form');
      setDraftQueue([]);
      resetFormFields(defaultCategory || 'property');
    }
  }, [isOpen, defaultCategory]);

  // محاسبه خودکار ارزش سکه با تغییر نوع سکه یا تعداد
  useEffect(() => {
    if (category === 'gold' && preciousSubType === 'coin') {
      const selected = COIN_OPTIONS.find((c) => c.id === coinType);
      const count = Math.max(1, Number(coinCount) || 1);
      if (selected) {
        setAmountToman(String(selected.approxPriceToman * count));
        if (!name || COIN_OPTIONS.some((o) => o.label === name)) {
          setName(selected.label);
        }
      }
    }
  }, [category, preciousSubType, coinType, coinCount]);

  const vehicleCountries = VEHICLE_HIERARCHY_CATALOG[vehicleKind] || [];
  const activeCountry = vehicleCountries.find((c) => c.id === vehicleCountryId) || vehicleCountries[0];
  const activeBrands = activeCountry?.brands || [];
  const activeBrand = activeBrands.find((b) => b.id === vehicleBrandId) || activeBrands[0];

  const searchedVehicleProducts = useMemo(() => {
    const q = vehicleSearch.trim().toLowerCase();
    if (!q) return activeBrand?.products || [];
    const all: typeof activeBrand.products = [];
    for (const c of vehicleCountries) {
      for (const b of c.brands) {
        for (const p of b.products) {
          if (
            p.name.toLowerCase().includes(q) ||
            b.name.toLowerCase().includes(q) ||
            p.company.toLowerCase().includes(q)
          ) {
            all.push(p);
          }
        }
      }
    }
    return all;
  }, [vehicleSearch, vehicleCountries, activeBrand]);

  if (!isOpen) return null;

  const catColor = CATEGORY_CONFIG[category]?.color || '#38bdf8';

  const resolveOwnership = (): {
    ownership: AssetOwnership;
    ownershipPath: string[];
  } => {
    const path: string[] = [];
    let mapped: AssetOwnership = 'self';
    if (selectedRootOwn) {
      path.push(selectedRootOwn.label);
      mapped = selectedRootOwn.mappedOwnership;
    }
    if (selectedMidOwn) {
      path.push(selectedMidOwn.label);
      mapped = selectedMidOwn.mappedOwnership;
    }
    if (selectedLeafOwn) {
      path.push(selectedLeafOwn.label);
      mapped = selectedLeafOwn.mappedOwnership;
    }
    return { ownership: mapped, ownershipPath: path };
  };

  const getNumericRials = (valStr: string) => {
    const num = Number(valStr.replace(/[^0-9.]/g, '')) || 0;
    return num * 10;
  };

  const handleGoNextStep = () => {
    const today = getCurrentPersianDate();
    const countNum = Math.max(1, Number(coinCount) || 1);

    const baseTitle =
      name.trim() ||
      (category === 'contract'
        ? businessName.trim() || 'کسب‌وکار جدید'
        : category === 'gold' && preciousSubType === 'other_metal' && otherMetalName.trim()
          ? otherMetalName.trim()
          : CATEGORY_CONFIG[category]?.label || 'دارایی جدید');

    const finalTitle =
      category === 'gold' && preciousSubType === 'coin' && countNum > 1 && !baseTitle.includes('عدد')
        ? `${baseTitle} (${countNum} عدد)`
        : baseTitle;

    const currentValRials =
      category === 'contract'
        ? getNumericRials(monthlyPayoutToman)
        : getNumericRials(amountToman);

    const buyValRials = purchasePriceToman ? getNumericRials(purchasePriceToman) : currentValRials;
    const { ownership, ownershipPath } = resolveOwnership();

    const assetPayload: Omit<AssetItem, 'id' | 'createdAt'> = {
      name: finalTitle,
      category,
      estimatedValue: currentValRials,
      purchasePrice: buyValRials,
      twoDaysAgoValue: buyValRials,
      purchaseDate: today,
      ownership: requiresOwnership(category) ? ownership : 'self',
      ownershipPath: requiresOwnership(category) ? ownershipPath : undefined,
      vehicleType:
        category === 'vehicle'
          ? vehicleKind === 'motorcycle'
            ? 'motor_street'
            : 'car_sedan'
          : undefined,
      brand: category === 'vehicle' ? activeBrand?.name : undefined,
      year: category === 'vehicle' ? Number(vehicleYear) || 1402 : undefined,
      preciousSubType: category === 'gold' ? preciousSubType : undefined,
      coinType: category === 'gold' && preciousSubType === 'coin' ? coinType : undefined,
      coinCount: category === 'gold' ? countNum : undefined,
      goldGrams: category === 'gold' && goldWeightGrams ? Number(goldWeightGrams) : undefined,
      goldCarat: category === 'gold' ? Number(goldKarat) : undefined,
      otherMetalName: category === 'gold' && otherMetalName.trim() ? otherMetalName.trim() : undefined,
      incomeType: category === 'contract' ? incomeType : undefined,
      businessName: category === 'contract' ? businessName.trim() || finalTitle : undefined,
      monthlyPayout: category === 'contract' ? getNumericRials(monthlyPayoutToman) : undefined,
      payoutDayOfMonth: category === 'contract' ? Number(payoutDay) || 1 : undefined,
      autoAddToAssetsMonthly: category === 'contract' ? autoMonthly : undefined,
      cryptoSymbol: category === 'crypto' ? cryptoSymbol : undefined,
      cryptoAmount: category === 'crypto' ? Number(cryptoAmount) || undefined : undefined,
      currencyCode: category === 'currency' ? currencyCode : undefined,
      currencyAmount: category === 'currency' ? Number(currencyAmount) || undefined : undefined,
      note: note.trim() || undefined,
    };

    const subtitleParts: string[] = [CATEGORY_CONFIG[category]?.shortLabel || ''];
    if (category === 'gold' && preciousSubType === 'coin') {
      subtitleParts.push(`${countNum} عدد`);
    } else if (category === 'gold' && goldWeightGrams) {
      subtitleParts.push(`${goldWeightGrams} گرم`);
    }
    if (requiresOwnership(category) && ownershipPath.length > 0) {
      subtitleParts.push(ownershipPath.join(' › '));
    }

    const newItem: DraftStagedItem = {
      draftId: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mode: 'asset',
      category,
      title: finalTitle,
      amountRials: currentValRials,
      purchasePriceRials: buyValRials,
      subtitle: subtitleParts.filter(Boolean).join(' • '),
      assetPayload,
      recipientLabel: selectedMidOwn?.label || selectedRootOwn?.label || 'شخصی',
      note: note.trim() || undefined,
    };

    setDraftQueue((prev) => [...prev, newItem]);
    setStep('summary');
  };

  const handleUpdateDraftMode = (draftId: string, mode: DraftTargetMode) => {
    setDraftQueue((prev) =>
      prev.map((d) => (d.draftId === draftId ? { ...d, mode } : d))
    );
  };

  const handleRemoveDraft = (draftId: string) => {
    setDraftQueue((prev) => prev.filter((d) => d.draftId !== draftId));
  };

  const handleConfirmAllDone = () => {
    const today = getCurrentPersianDate();
    let assetCount = 0;

    for (const item of draftQueue) {
      if (item.mode === 'asset') {
        onAdd(item.assetPayload);
        assetCount += 1;
      } else if (item.mode === 'future' && onAddFuturePurchase) {
        onAddFuturePurchase({
          title: item.title,
          estimatedCost: item.amountRials > 0 ? item.amountRials : 100_000_000,
          orderNumber: 1,
          dimension: 'vehicle' as any,
          currentSaved: 0,
          targetTimeframe: '۶ ماه آینده',
          priority: 'essential' as any,
          status: 'planning' as any,
          linkedAssetCategory: item.category,
          isAchieved: false,
        });
      } else if (item.mode === 'debt' && onAddDebt) {
        onAddDebt({
          title: item.title,
          type: 'personal_debt',
          recipientOrBank: item.recipientLabel,
          isPaid: false,
          totalAmount: item.amountRials > 0 ? item.amountRials : 10_000_000,
          remainingAmount: item.amountRials > 0 ? item.amountRials : 10_000_000,
          dueDate: today,
          notes: item.note,
        });
      }
    }

    if (assetCount > 0 || draftQueue.length > 0) {
      onBatchComplete?.(draftQueue.length);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-2 sm:p-4">
      <div
        className="w-full max-w-[420px] max-h-[90dvh] flex flex-col rounded-3xl glass-panel border border-white/15 overflow-hidden"
        style={{ boxShadow: `0 20px 60px -15px ${catColor}45` }}
      >
        {/* هدر ثابت بالای پنجره در تمام مراحل هنگام اسکرول */}
        <div className="sticky top-0 z-30 flex items-center justify-between px-5 py-3.5 bg-[#080d1a]/90 backdrop-blur-xl border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: catColor }} />
            <h2 className="text-sm font-extrabold text-white">
              {step === 'form'
                ? `ثبت در ${CATEGORY_CONFIG[category]?.label || 'دارایی‌ها'}`
                : `خلاصه اقلام آماده ثبت (${draftQueue.length.toLocaleString('fa-IR')})`}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {step === 'form' && draftQueue.length > 0 && (
              <button
                type="button"
                onClick={() => setStep('summary')}
                className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[11px] font-bold lg-squish"
              >
                سبد ({draftQueue.length.toLocaleString('fa-IR')})
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/10 text-slate-300 lg-squish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* بدنه قابل اسکرول */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {step === 'form' ? (
            <>
              {!isCategoryLocked && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">دسته‌بندی</label>
                  <div className="grid grid-cols-3 gap-2">
                    {ASSET_CATEGORIES_CATALOG.map((c) => {
                      const active = category === c.id;
                      const cColor = CATEGORY_CONFIG[c.id]?.color || '#38bdf8';
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setCategory(c.id)}
                          style={{
                            borderColor: active ? cColor : 'rgba(255,255,255,0.1)',
                            backgroundColor: active ? `${cColor}22` : 'rgba(255,255,255,0.04)',
                          }}
                          className="px-2 py-2 rounded-xl border text-[11px] font-bold text-white truncate lg-squish"
                        >
                          {c.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* بخش وسایل نقلیه */}
              {category === 'vehicle' && (
                <div className="space-y-3 p-3 rounded-2xl bg-white/5 border border-white/10">
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { id: 'car', label: 'خودرو' },
                      { id: 'motorcycle', label: 'موتور' },
                      { id: 'bicycle', label: 'دوچرخه' },
                      { id: 'other_vehicle', label: 'سایر' },
                    ].map((vk) => (
                      <button
                        key={vk.id}
                        type="button"
                        onClick={() => {
                          setVehicleKind(vk.id as VehicleKind);
                          setVehicleCountryId(VEHICLE_HIERARCHY_CATALOG[vk.id as VehicleKind]?.[0]?.id || '');
                          setVehicleBrandId('');
                        }}
                        className={`py-2 rounded-xl text-xs font-bold lg-squish ${
                          vehicleKind === vk.id
                            ? 'bg-sky-500 text-white'
                            : 'bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {vk.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                    <input
                      type="text"
                      value={vehicleSearch}
                      onChange={(e) => setVehicleSearch(e.target.value)}
                      placeholder="جستجوی نام خودرو، موتور، برند یا شرکت..."
                      className="w-full pr-9 pl-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-sky-400"
                    />
                  </div>

                  {!vehicleSearch.trim() && (
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {vehicleCountries.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setVehicleCountryId(c.id);
                              setVehicleBrandId('');
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                              activeCountry?.id === c.id
                                ? 'bg-sky-500/25 text-sky-300 border border-sky-400/40'
                                : 'bg-white/5 text-slate-300'
                            }`}
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeBrands.map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => setVehicleBrandId(b.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                              activeBrand?.id === b.id
                                ? 'bg-indigo-500/30 text-indigo-200 border border-indigo-400/50'
                                : 'bg-white/5 text-slate-300'
                            }`}
                          >
                            {b.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-1.5 max-h-32 overflow-y-auto">
                    {searchedVehicleProducts.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setName(p.name);
                          setAmountToman(String(p.approxToman));
                        }}
                        className={`p-2 rounded-xl text-right border text-[11px] transition-all ${
                          name === p.name
                            ? 'bg-sky-500/20 border-sky-400 text-white'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <div className="font-bold truncate">{p.name}</div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {p.categoryGroup} • {p.company}
                        </div>
                      </button>
                    ))}
                  </div>

                  <input
                    type="number"
                    value={vehicleYear}
                    onChange={(e) => setVehicleYear(e.target.value)}
                    placeholder="سال ساخت (مثلاً ۱۴۰۲)"
                    className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs text-white"
                  />
                </div>
              )}

              {/* بخش دقیق طلا، سکه (با تعداد)، نقره، سایر فلزات و جواهرات */}
              {category === 'gold' && (
                <div className="space-y-3 p-3 rounded-2xl bg-white/5 border border-white/10">
                  <div className="grid grid-cols-3 gap-1.5">
                    {PRECIOUS_SUBTYPE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPreciousSubType(opt.id)}
                        className={`p-2 rounded-xl text-[11px] font-bold border ${
                          preciousSubType === opt.id
                            ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                            : 'bg-white/5 border-white/10 text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {preciousSubType === 'coin' && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-1.5">
                        {COIN_OPTIONS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setCoinType(c.id)}
                            className={`p-2 rounded-xl text-[11px] text-right border ${
                              coinType === c.id
                                ? 'bg-amber-500/20 border-amber-400 text-white'
                                : 'bg-white/5 border-white/10 text-slate-300'
                            }`}
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-amber-200 font-bold shrink-0">تعداد سکه:</span>
                        <input
                          type="number"
                          min={1}
                          value={coinCount}
                          onChange={(e) => setCoinCount(e.target.value)}
                          placeholder="تعداد"
                          className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-amber-400/30 text-xs text-white font-bold"
                        />
                      </div>
                    </div>
                  )}

                  {preciousSubType === 'other_metal' && (
                    <input
                      type="text"
                      value={otherMetalName}
                      onChange={(e) => setOtherMetalName(e.target.value)}
                      placeholder="نام فلز (مثلاً پلاتین، پالادیوم، مس)"
                      className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs text-white"
                    />
                  )}

                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="number"
                      value={goldWeightGrams}
                      onChange={(e) => setGoldWeightGrams(e.target.value)}
                      placeholder="وزن (گرم)"
                      className="px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs text-white"
                    />
                    {preciousSubType !== 'coin' && (
                      <input
                        type="number"
                        min={1}
                        value={coinCount}
                        onChange={(e) => setCoinCount(e.target.value)}
                        placeholder="تعداد قطعه"
                        className="px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs text-white"
                      />
                    )}
                    <select
                      value={goldKarat}
                      onChange={(e) => setGoldKarat(e.target.value as '18' | '24')}
                      className="px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs text-white"
                    >
                      <option value="18">عیار ۱۸ / ۹۲۵</option>
                      <option value="24">عیار ۲۴ / ۹۹۹</option>
                    </select>
                  </div>
                </div>
              )}

              {/* بخش رمزارز */}
              {category === 'crypto' && (
                <div className="space-y-2 p-3 rounded-2xl bg-white/5 border border-white/10">
                  <div className="flex flex-wrap gap-1.5">
                    {CRYPTO_COIN_OPTIONS.map((c) => (
                      <button
                        key={c.symbol}
                        type="button"
                        onClick={() => {
                          setCryptoSymbol(c.symbol);
                          if (!name) setName(c.name);
                        }}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border ${
                          cryptoSymbol === c.symbol
                            ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                            : 'bg-white/5 border-white/10 text-slate-300'
                        }`}
                      >
                        {c.symbol}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    value={cryptoAmount}
                    onChange={(e) => setCryptoAmount(e.target.value)}
                    placeholder="مقدار / تعداد واحد"
                    className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs text-white"
                  />
                </div>
              )}

              {/* بخش ارز خارجی */}
              {category === 'currency' && (
                <div className="space-y-2 p-3 rounded-2xl bg-white/5 border border-white/10">
                  <div className="flex flex-wrap gap-1.5">
                    {FOREIGN_CURRENCY_OPTIONS.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          setCurrencyCode(c.code);
                          if (!name) setName(c.label);
                        }}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border ${
                          currencyCode === c.code
                            ? 'bg-orange-500/25 border-orange-400 text-orange-200'
                            : 'bg-white/5 border-white/10 text-slate-300'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    value={currencyAmount}
                    onChange={(e) => setCurrencyAmount(e.target.value)}
                    placeholder="مقدار ارز"
                    className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs text-white"
                  />
                </div>
              )}

              {/* بخش کسب‌وکار و درآمد */}
              {category === 'contract' ? (
                <div className="space-y-3 p-3 rounded-2xl bg-white/5 border border-white/10">
                  <label className="block text-xs font-semibold text-slate-300">نوع منبع درآمد یا کسب‌وکار</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {INCOME_SOURCE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setIncomeType(opt.id)}
                        className={`p-2 rounded-xl text-[11px] font-bold text-right border ${
                          incomeType === opt.id
                            ? 'bg-indigo-500/25 border-indigo-400 text-indigo-200'
                            : 'bg-white/5 border-white/10 text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => {
                      setBusinessName(e.target.value);
                      setName(e.target.value);
                    }}
                    placeholder={
                      incomeType === 'salary'
                        ? 'نام محل کار یا سمت شغلی'
                        : 'نام کسب‌وکار، مغازه یا پروژه'
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-black/30 border border-white/10 text-sm text-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      value={monthlyPayoutToman}
                      onChange={(e) => setMonthlyPayoutToman(e.target.value)}
                      placeholder={incomeType === 'salary' ? 'حقوق ماهانه (تومان)' : 'درآمد ماهانه (تومان)'}
                      className="w-full px-3 py-2.5 rounded-xl bg-black/30 border border-white/10 text-sm text-white"
                    />
                    <input
                      type="number"
                      min={1}
                      max={31}
                      value={payoutDay}
                      onChange={(e) => setPayoutDay(e.target.value)}
                      placeholder="روز واریز در ماه"
                      className="w-full px-3 py-2.5 rounded-xl bg-black/30 border border-white/10 text-sm text-white"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoMonthly}
                      onChange={(e) => setAutoMonthly(e.target.checked)}
                      className="rounded"
                    />
                    <span>یادآوری و تایید خودکار سررسید ماهانه در صفحه خانه</span>
                  </label>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">عنوان</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="مثلاً: آپارتمان، سکه امامی، پلی‌استیشن..."
                      className="w-full px-3 py-2.5 rounded-xl bg-black/30 border border-white/10 text-sm text-white focus:outline-none focus:border-sky-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">ارزش فعلی (تومان)</label>
                      <input
                        type="number"
                        value={amountToman}
                        onChange={(e) => setAmountToman(e.target.value)}
                        placeholder="مثلاً 650000000"
                        className="w-full px-3 py-2.5 rounded-xl bg-black/30 border border-white/10 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">قیمت خرید اولیه (تومان)</label>
                      <input
                        type="number"
                        value={purchasePriceToman}
                        onChange={(e) => setPurchasePriceToman(e.target.value)}
                        placeholder="اختیاری"
                        className="w-full px-3 py-2.5 rounded-xl bg-black/30 border border-white/10 text-sm text-white"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* مالکیت درختی رنگی */}
              {requiresOwnership(category) && (
                <div className="space-y-2 p-3 rounded-2xl bg-white/5 border border-white/10">
                  <label className="block text-xs font-semibold text-slate-300">مالکیت (انتخاب درختی)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {OWNERSHIP_TREE.map((node) => {
                      const active = selectedRootOwn?.id === node.id;
                      const ownCfg = getOwnershipConfig(node.mappedOwnership);
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => {
                            setSelectedRootOwn(node);
                            setSelectedMidOwn(null);
                            setSelectedLeafOwn(null);
                          }}
                          style={{
                            backgroundColor: active ? `${ownCfg.color}30` : `${ownCfg.color}14`,
                            borderColor: active ? ownCfg.color : `${ownCfg.color}45`,
                            color: active ? '#ffffff' : ownCfg.color,
                          }}
                          className="py-2 rounded-xl text-xs font-bold border lg-squish transition-all duration-300"
                        >
                          {node.label}
                        </button>
                      );
                    })}
                  </div>

                  {selectedRootOwn?.children && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {selectedRootOwn.children.map((mid) => {
                        const active = selectedMidOwn?.id === mid.id;
                        const ownCfg = getOwnershipConfig(mid.mappedOwnership);
                        return (
                          <button
                            key={mid.id}
                            type="button"
                            onClick={() => {
                              setSelectedMidOwn(active ? null : mid);
                              setSelectedLeafOwn(null);
                            }}
                            style={{
                              backgroundColor: active ? `${ownCfg.color}30` : `${ownCfg.color}14`,
                              borderColor: active ? ownCfg.color : `${ownCfg.color}45`,
                              color: active ? '#ffffff' : ownCfg.color,
                            }}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all duration-300"
                          >
                            <ChevronLeft className="w-3 h-3" />
                            <span>{mid.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {selectedMidOwn?.children && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {selectedMidOwn.children.map((leaf) => {
                        const active = selectedLeafOwn?.id === leaf.id;
                        const ownCfg = getOwnershipConfig(leaf.mappedOwnership);
                        return (
                          <button
                            key={leaf.id}
                            type="button"
                            onClick={() => setSelectedLeafOwn(active ? null : leaf)}
                            style={{
                              backgroundColor: active ? `${ownCfg.color}30` : `${ownCfg.color}14`,
                              borderColor: active ? ownCfg.color : `${ownCfg.color}45`,
                              color: active ? '#ffffff' : ownCfg.color,
                            }}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all duration-300"
                          >
                            {leaf.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="یادداشت کوتاه (اختیاری)"
                className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs text-white"
              />
            </>
          ) : (
            /* مرحله دوم: کارت‌های خلاصه با انتخابگر کپسولی سه‌حالته (دارایی / هدف‌گذاری / بدهی) + افزودن سریع + تایید نهایی */
            <div className="space-y-3">
              {draftQueue.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  هیچ موردی در فهرست نیست. برای افزودن دکمه زیر را بزنید.
                </div>
              ) : (
                draftQueue.map((item) => {
                  const itemColor = CATEGORY_CONFIG[item.category]?.color || '#38bdf8';
                  return (
                    <div
                      key={item.draftId}
                      style={{ borderColor: `${itemColor}45` }}
                      className="rounded-2xl p-3 bg-white/5 border space-y-2.5 transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: itemColor }}
                            />
                            <h3 className="text-xs font-extrabold text-white truncate">
                              {item.title}
                            </h3>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                            {item.subtitle}
                          </p>
                          <div className="text-xs font-bold text-sky-300 mt-1 tabular-nums">
                            {formatTomanShort(item.amountRials)}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveDraft(item.draftId)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                          title="حذف از فهرست"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* کنترل کپسولی سه‌حالته شبیه نوار ناوبری در سمت چپ کارت */}
                      <div className="flex justify-end">
                        <div className="inline-flex items-center p-1 rounded-full bg-black/40 border border-white/10 gap-1">
                          {(
                            [
                              { id: 'asset', label: 'دارایی', icon: Wallet, activeClass: 'bg-emerald-500 text-slate-950' },
                              { id: 'future', label: 'هدف‌گذاری', icon: Target, activeClass: 'bg-amber-400 text-slate-950' },
                              { id: 'debt', label: 'بدهی', icon: Receipt, activeClass: 'bg-rose-500 text-white' },
                            ] as const
                          ).map((opt) => {
                            const Icon = opt.icon;
                            const isSelected = item.mode === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => handleUpdateDraftMode(item.draftId, opt.id)}
                                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold transition-all duration-300 lg-squish ${
                                  isSelected
                                    ? `${opt.activeClass} shadow-sm`
                                    : 'text-slate-300 hover:text-white'
                                }`}
                              >
                                <Icon className="w-3 h-3" />
                                <span>{opt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              {/* دکمه + سریع برای اضافه کردن مورد بعدی پشت سر هم */}
              <button
                type="button"
                onClick={() => {
                  resetFormFields(isCategoryLocked ? category : undefined);
                  setStep('form');
                }}
                className="w-full flex items-center justify-center gap-1.5 py-3 rounded-2xl border border-dashed border-sky-400/50 bg-sky-500/10 hover:bg-sky-500/20 text-sky-200 text-xs font-extrabold lg-squish"
              >
                <Plus className="w-4 h-4" />
                <span>ثبت سریع مورد بعدی</span>
              </button>
            </div>
          )}
        </div>

        {/* فوتر ثابت پایین مودال */}
        <div className="px-5 py-3.5 bg-[#080d1a]/90 backdrop-blur-xl border-t border-white/10 shrink-0">
          {step === 'form' ? (
            <button
              type="button"
              onClick={handleGoNextStep}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-sm lg-squish"
            >
              <span>مرحله بعد</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={draftQueue.length === 0}
              onClick={handleConfirmAllDone}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-extrabold text-sm lg-squish"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>تایید نهایی و نمایش در دایره</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

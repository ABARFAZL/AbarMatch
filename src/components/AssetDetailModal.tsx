import React, { useState, useEffect } from 'react';
import { AssetItem, AssetCategory, AssetOwnership, DocumentStatusLog } from '../types';
import { valuationEngine } from '../services/valuation';
import { getVehicleExternalLinks, getPropertyDivarUrl } from '../utils/externalLinks';
import { DivarLogo, VehicleBrandLogo, VehicleFrontShowcase } from './BrandVisuals';
import { AssetProfitChartView } from './AssetProfitChartView';
import {
  PRECIOUS_SUBTYPE_OPTIONS,
  COIN_OPTIONS,
  CRYPTO_WALLET_TYPES,
  INCOME_SOURCE_OPTIONS
} from '../data/assetCatalog';
import {
  OWNERSHIP_LIST,
  getOwnershipConfig,
  getDocumentStatusPresets,
  getCurrentPersianDateTime
} from '../utils/ownership';
import {
  X,
  Calendar,
  DollarSign,
  TrendingUp,
  TrendingDown,
  FileText,
  Trash2,
  ShieldCheck,
  Car,
  Building2,
  Coins,
  Landmark,
  Wallet,
  Briefcase,
  CheckCircle2,
  Sparkles,
  Clock,
  Gauge,
  Users,
  BarChart3,
  History,
  Edit3,
  Check,
  HandCoins,
  BellRing,
  Gem,
  ExternalLink
} from 'lucide-react';

interface AssetDetailModalProps {
  asset: AssetItem | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate?: (asset: AssetItem) => void;
  onDelete: (id: string) => void;
}

function formatTomanReadable(toman: number): string {
  const abs = Math.abs(toman);
  if (abs >= 1000000000) {
    const b = (abs / 1000000000).toFixed(2).replace(/\.00$/, '').replace('.', '٫');
    return `${b} میلیارد تومان`;
  }
  if (abs >= 1000000) {
    return `${Math.round(abs / 1000000).toLocaleString('fa-IR')} میلیون تومان`;
  }
  return `${abs.toLocaleString('fa-IR')} تومان`;
}

export const AssetDetailModal: React.FC<AssetDetailModalProps> = ({
  asset,
  isOpen,
  onClose,
  onUpdate,
  onDelete,
}) => {
  const [showChartPage, setShowChartPage] = useState(false);

  // ویرایش وضعیت سند و ثبت لاگ
  const [isEditingDoc, setIsEditingDoc] = useState(false);
  const [nextDocStatus, setNextDocStatus] = useState('');
  const [docChangeNote, setDocChangeNote] = useState('');

  // تغییر سریع مالکیت
  const [isEditingOwner, setIsEditingOwner] = useState(false);

  // ویرایش سریع قیمت خرید و ارزش روز
  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [editCurrentValToman, setEditCurrentValToman] = useState('');
  const [editPurchaseValToman, setEditPurchaseValToman] = useState('');

  useEffect(() => {
    if (isOpen && asset) {
      setShowChartPage(false);
      setIsEditingDoc(false);
      setIsEditingOwner(false);
      setIsEditingPrice(false);
      setNextDocStatus(asset.documentStatus || 'معتبر و شخصی');
      setDocChangeNote('');
      setEditCurrentValToman(String(Math.round((asset.estimatedValue || 0) / 10)));
      setEditPurchaseValToman(asset.purchasePrice ? String(Math.round(asset.purchasePrice / 10)) : '');
    }
  }, [isOpen, asset?.id]);

  if (!isOpen || !asset) return null;

  const analysis = valuationEngine.analyzeAssetPerformance(asset);
  const ownershipCfg = getOwnershipConfig(asset.ownership);
  const currentDocStatus = asset.documentStatus || 'معتبر و شخصی';
  const docLogs = asset.documentLogs || [];
  const docPresets = getDocumentStatusPresets(asset.category);

  // تغییر وضعیت سند همراه با ثبت تاریخچه (لاگ) دقیق با تاریخ
  const handleSaveDocumentChange = () => {
    const trimmed = nextDocStatus.trim();
    if (!trimmed || !onUpdate) {
      setIsEditingDoc(false);
      return;
    }

    const newLog: DocumentStatusLog = {
      id: `doclog-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      previousStatus: currentDocStatus,
      newStatus: trimmed,
      changedAt: getCurrentPersianDateTime(),
      note: docChangeNote.trim() || undefined,
    };

    const updatedAsset: AssetItem = {
      ...asset,
      documentStatus: trimmed,
      documentLogs: [newLog, ...docLogs],
    };

    onUpdate(updatedAsset);
    setDocChangeNote('');
    setIsEditingDoc(false);
  };

  // حذف تک‌تک لاگ‌های تغییر وضعیت سند
  const handleDeleteDocLog = (logId: string) => {
    if (!onUpdate) return;
    const filteredLogs = docLogs.filter(l => l.id !== logId);
    onUpdate({
      ...asset,
      documentLogs: filteredLogs,
    });
  };

  // تغییر مالکیت
  const handleChangeOwnership = (newOwner: AssetOwnership) => {
    if (!onUpdate) return;
    onUpdate({
      ...asset,
      ownership: newOwner,
    });
    setIsEditingOwner(false);
  };

  // ذخیره اصلاح قیمت روز یا قیمت خرید
  const handleSavePrices = () => {
    if (!onUpdate) return;
    const nextEst = (parseInt(editCurrentValToman.replace(/[^\d]/g, ''), 10) || 0) * 10;
    const nextPurchNum = parseInt(editPurchaseValToman.replace(/[^\d]/g, ''), 10);
    const nextPurch = !isNaN(nextPurchNum) && nextPurchNum > 0 ? nextPurchNum * 10 : undefined;

    onUpdate({
      ...asset,
      estimatedValue: nextEst > 0 ? nextEst : asset.estimatedValue,
      purchasePrice: nextPurch,
    });
    setIsEditingPrice(false);
  };

  const getCategoryIcon = (category: AssetCategory) => {
    switch (category) {
      case 'property': return Building2;
      case 'vehicle': return Car;
      case 'gold': return asset.preciousSubType === 'jewelry' ? Gem : Coins;
      case 'bank': return Landmark;
      case 'crypto': return Wallet;
      case 'contract': return FileText;
      case 'stock': return TrendingUp;
      case 'currency': return DollarSign;
      case 'business': return Briefcase;
      case 'receivable': return HandCoins;
      default: return CheckCircle2;
    }
  };

  const getCategoryColor = (category: AssetCategory) => {
    switch (category) {
      case 'property': return '#38bdf8';
      case 'vehicle': return '#c084fc';
      case 'gold': return '#fbbf24';
      case 'bank': return '#34d399';
      case 'crypto': return '#f472b6';
      case 'contract': return '#818cf8';
      case 'stock': return '#2dd4bf';
      case 'currency': return '#a3e635';
      case 'business': return '#fb923c';
      case 'receivable': return '#06b6d4';
      default: return '#94a3b8';
    }
  };

  const getCategoryTitle = (category: AssetCategory) => {
    switch (category) {
      case 'property': return 'املاک و مسکن';
      case 'vehicle': return 'وسایل نقلیه';
      case 'gold': return 'طلا، سکه و فلزات';
      case 'bank': return 'بانک و نقدینگی';
      case 'crypto': return 'رمزارز و دیجیتال';
      case 'contract': return 'کسب‌وکار';
      case 'stock': return 'بورس و صندوق';
      case 'currency': return 'ذخیره ارزی';
      case 'business': return 'تجهیزات و ابزار';
      case 'receivable': return 'طلب و چک دریافتی';
      case 'entertainment': return 'تفریحات و سرگرمی';
      default: return 'لوازم و سایر دارایی‌ها';
    }
  };

  const Icon = getCategoryIcon(asset.category);
  const catColor = getCategoryColor(asset.category);
  const isRealProfit = analysis.realProfitLossToman >= 0;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">

        <div className="fixed inset-0" onClick={onClose} />

        <div
          dir="rtl"
          className="relative z-10 w-full sm:max-w-md max-h-[92vh] overflow-y-auto bg-[#080d1a]/95 border border-white/20 rounded-t-[32px] sm:rounded-[32px] p-5 shadow-2xl backdrop-blur-2xl transition-all duration-300 animate-slideUp text-right"
          style={{
            boxShadow: `0 10px 40px -10px ${catColor}40, 0 0 0 1px rgba(255,255,255,0.1) inset`
          }}
        >
          <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-3.5 sm:hidden" />

          {/* سربرگ کارت */}
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border"
                style={{
                  backgroundColor: `${catColor}20`,
                  borderColor: `${catColor}40`,
                  color: catColor,
                  boxShadow: `0 0 16px ${catColor}30`
                }}
              >
                <Icon className="w-6 h-6" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-md text-white"
                    style={{ backgroundColor: `${catColor}35` }}
                  >
                    {getCategoryTitle(asset.category)}
                  </span>
                  {/* بج رنگی مالکیت */}
                  <button
                    type="button"
                    onClick={() => setIsEditingOwner(!isEditingOwner)}
                    className="text-[10px] font-black px-2 py-0.5 rounded-md flex items-center gap-1 border cursor-pointer transition-all hover:scale-105"
                    style={{
                      backgroundColor: ownershipCfg.bgTint,
                      borderColor: ownershipCfg.borderTint,
                      color: ownershipCfg.color,
                    }}
                    title="تغییر مالکیت"
                  >
                    <Users className="w-2.5 h-2.5" />
                    <span>مالک: {asset.ownershipName || ownershipCfg.shortLabel}</span>
                  </button>
                </div>
                <h3 className="text-base font-black text-white mt-1 truncate">
                  {asset.name}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 hover:bg-white/15 text-slate-400 hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* تغییر سریع مالکیت در صورت باز شدن */}
          {isEditingOwner && (
            <div className="mt-3 p-3 rounded-2xl bg-white/5 border border-white/15 space-y-2 animate-fadeIn">
              <span className="text-[11px] font-bold text-slate-200 block">انتخاب مالک جدید این دارایی:</span>
              <div className="flex flex-wrap gap-1.5">
                {OWNERSHIP_LIST.map((own) => {
                  const active = (asset.ownership || 'self') === own.id;
                  return (
                    <button
                      key={own.id}
                      type="button"
                      onClick={() => handleChangeOwnership(own.id)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1.5 border cursor-pointer transition-all ${
                        active ? 'text-white' : 'bg-black/35 border-white/10 text-slate-300 hover:bg-black/50'
                      }`}
                      style={active ? {
                        backgroundColor: own.bgTint,
                        borderColor: own.color,
                      } : {}}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: own.color }} />
                      <span>{own.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* بدنه اصلی */}
          <div className="space-y-3.5 mt-3.5">

            {/* تصویر تمام‌رخ خودرو یا موتور + دکمه دیوار با لوگو و دکمه قیمت نو با لوگوی برند */}
            {asset.category === 'vehicle' && (() => {
              const links = getVehicleExternalLinks(asset);
              return (
                <div className="space-y-2.5">
                  <VehicleFrontShowcase
                    name={asset.name}
                    brand={asset.brand}
                    vehicleType={asset.vehicleType}
                    accentColor={catColor}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={links.divarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-[#A62626]/20 hover:bg-[#A62626]/35 border border-[#A62626]/55 text-rose-100 text-[11px] font-bold lg-squish transition-all"
                    >
                      <DivarLogo className="w-4 h-4 shrink-0" />
                      <span className="truncate">آگهی دیوار این مدل</span>
                    </a>
                    <a
                      href={links.officialNewPriceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-100 text-[11px] font-bold lg-squish transition-all"
                    >
                      <VehicleBrandLogo name={asset.name} brand={asset.brand} className="w-4 h-4 shrink-0" color="#7dd3fc" />
                      <span className="truncate">قیمت نو ({links.officialSiteLabel})</span>
                    </a>
                  </div>
                </div>
              );
            })()}

            {asset.category === 'property' && (
              <a
                href={getPropertyDivarUrl(asset.city, asset.district)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-[#A62626]/15 hover:bg-[#A62626]/30 border border-[#A62626]/45 text-rose-100 text-[11px] font-bold lg-squish transition-all"
              >
                <DivarLogo className="w-4 h-4 shrink-0" />
                <span>مشاهده قیمت املاک مشابه در دیوار</span>
              </a>
            )}

            {/* تیتر اول به زبان ساده: چند خریدی به ارزش الان، الان چنده، چقدر توی سود یا ضرری + دکمه درصد برای صفحه نمودار */}
            <div
              className={`p-4 rounded-2xl border space-y-3 ${
                analysis.hasPurchasePrice
                  ? isRealProfit
                    ? 'bg-gradient-to-br from-emerald-950/55 via-slate-900/80 to-emerald-900/20 border-emerald-500/35'
                    : 'bg-gradient-to-br from-rose-950/55 via-slate-900/80 to-rose-900/20 border-rose-500/35'
                  : 'bg-white/5 border-white/15'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-extrabold text-sky-300 block">
                    به زبان ساده: الان چند می‌ارزه و چند برات افتاده؟
                  </span>
                  {analysis.hasPurchasePrice ? (
                    <p className={`text-sm font-black mt-1 ${isRealProfit ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {isRealProfit
                        ? `${formatTomanReadable(analysis.realProfitLossToman)} توی سود هستی`
                        : `${formatTomanReadable(Math.abs(analysis.realProfitLossToman))} توی ضرر هستی`}
                    </p>
                  ) : (
                    <p className="text-xs font-bold text-amber-300 mt-1">
                      قیمت خرید ثبت نشده تا سود و ضرر حساب شود
                    </p>
                  )}
                </div>

                {/* دکمه درصد سود/ضرر: با کلیک، صفحه جدید نمودار سود و زیان طی زمان باز می‌شود */}
                {analysis.hasPurchasePrice && (
                  <button
                    type="button"
                    onClick={() => setShowChartPage(true)}
                    className={`px-3 py-2 rounded-2xl border text-center shrink-0 cursor-pointer active:scale-95 transition-all shadow-lg group ${
                      isRealProfit
                        ? 'bg-emerald-500/20 border-emerald-400/50 hover:bg-emerald-500/30 text-emerald-200'
                        : 'bg-rose-500/20 border-rose-400/50 hover:bg-rose-500/30 text-rose-200'
                    }`}
                    title="کلیک کنید تا نمودار سود و زیان طی زمان باز شود"
                  >
                    <div className="flex items-center justify-center gap-1 text-sm font-black">
                      {isRealProfit ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      <span dir="ltr" className="inline-block">
                        {analysis.realProfitLossPercent > 0
                          ? `+${analysis.realProfitLossPercent}٪`
                          : `${analysis.realProfitLossPercent}٪`}
                      </span>
                    </div>
                    <span className="text-[9px] flex items-center justify-center gap-0.5 mt-0.5 opacity-90 group-hover:underline">
                      <BarChart3 className="w-2.5 h-2.5" />
                      نمودار طی زمان
                    </span>
                  </button>
                )}
              </div>

              {/* دو باکس مقایسه ساده: چند خریدی به ارزش الان در برابر الان چند می‌ارزه */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/10">
                  <span className="text-[10px] text-slate-400 block">چند خریدی (به ارزش الان):</span>
                  <span className="text-xs font-black text-white block mt-0.5">
                    {analysis.hasPurchasePrice
                      ? formatTomanReadable(analysis.todayEquivalentCostToman)
                      : 'ثبت نشده'}
                  </span>
                  {analysis.hasPurchasePrice && (
                    <span className="text-[9px] text-slate-400 block mt-0.5">
                      پول زمان خرید: {formatTomanReadable(analysis.purchasePriceToman)}
                    </span>
                  )}
                </div>

                <div className="p-2.5 rounded-xl bg-black/40 border border-white/10">
                  <span className="text-[10px] text-slate-400 block">الان قیمتش چنده:</span>
                  <span className="text-xs font-black text-amber-300 block mt-0.5">
                    {formatTomanReadable(analysis.currentValToman)}
                  </span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">
                    {analysis.currentValToman.toLocaleString('fa-IR')} تومان
                  </span>
                </div>
              </div>

              {/* توضیح تفاوت عددی روی کاغذ با ارزش واقعی + دکمه اصلاح سریع قیمت */}
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10 text-[10px]">
                {analysis.hasPurchasePrice ? (
                  <span className="text-slate-300 leading-relaxed">
                    روی کاغذ {analysis.nominalProfitLossToman >= 0 ? 'رشد' : 'افت'} اسمی:{' '}
                    <b dir="ltr" className={`inline-block ${analysis.nominalProfitLossToman >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {analysis.nominalProfitLossPercent > 0
                        ? `+${analysis.nominalProfitLossPercent}٪`
                        : `${analysis.nominalProfitLossPercent}٪`}
                    </b>
                  </span>
                ) : (
                  <span className="text-slate-400">برای دیدن نمودار سود و ضرر، قیمت خرید را وارد کنید.</span>
                )}

                {onUpdate && (
                  <button
                    type="button"
                    onClick={() => setIsEditingPrice(!isEditingPrice)}
                    className="text-sky-300 hover:text-sky-200 font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>{analysis.hasPurchasePrice ? 'اصلاح قیمت' : 'ثبت قیمت خرید'}</span>
                  </button>
                )}
              </div>

              {/* پنل ویرایش سریع قیمت خرید و قیمت روز */}
              {isEditingPrice && (
                <div className="p-2.5 rounded-xl bg-black/50 border border-sky-400/30 space-y-2 animate-fadeIn">
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">قیمت روز (تومان):</label>
                      <input
                        type="text"
                        value={editCurrentValToman}
                        onChange={(e) => setEditCurrentValToman(e.target.value.replace(/[^\d]/g, ''))}
                        className="w-full bg-[#0a0f1d] border border-white/15 rounded-lg px-2 py-1 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">قیمت خرید (تومان):</label>
                      <input
                        type="text"
                        value={editPurchaseValToman}
                        onChange={(e) => setEditPurchaseValToman(e.target.value.replace(/[^\d]/g, ''))}
                        className="w-full bg-[#0a0f1d] border border-white/15 rounded-lg px-2 py-1 text-white text-xs"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsEditingPrice(false)}
                      className="px-2.5 py-1 rounded-lg bg-white/10 text-slate-300 text-[10px] cursor-pointer"
                    >
                      انصراف
                    </button>
                    <button
                      type="button"
                      onClick={handleSavePrices}
                      className="px-3 py-1 rounded-lg bg-sky-500 text-slate-950 font-bold text-[10px] cursor-pointer"
                    >
                      ذخیره قیمت
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* وضعیت سند و لاگ تاریخچه تغییرات با امکان تغییر و حذف لاگ‌ها */}
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/12 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-white">وضعیت سند و سوابق</span>
                </div>
                {onUpdate && (
                  <button
                    type="button"
                    onClick={() => setIsEditingDoc(!isEditingDoc)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/30 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>{isEditingDoc ? 'بستن تغییر' : 'تغییر وضعیت سند'}</span>
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/35 border border-white/10">
                <span className="text-[11px] text-slate-400">وضعیت فعلی سند:</span>
                <span className="text-xs font-black text-emerald-300">{currentDocStatus}</span>
              </div>

              {/* فرم تغییر وضعیت سند */}
              {isEditingDoc && (
                <div className="p-3 rounded-xl bg-black/50 border border-emerald-500/30 space-y-2 animate-fadeIn">
                  <span className="text-[10px] text-slate-300 font-bold block">وضعیت جدید را انتخاب یا وارد کنید:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {docPresets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setNextDocStatus(preset)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-semibold border cursor-pointer ${
                          nextDocStatus === preset
                            ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                            : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={nextDocStatus}
                    onChange={(e) => setNextDocStatus(e.target.value)}
                    placeholder="وضعیت جدید سند..."
                    className="w-full bg-[#0a0f1d] border border-white/15 rounded-lg px-2.5 py-1.5 text-white text-xs"
                  />
                  <input
                    type="text"
                    value={docChangeNote}
                    onChange={(e) => setDocChangeNote(e.target.value)}
                    placeholder="توضیح کوتاه برای این تغییر (اختیاری)..."
                    className="w-full bg-[#0a0f1d] border border-white/10 rounded-lg px-2.5 py-1.5 text-slate-200 text-[11px]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveDocumentChange}
                    className="w-full py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1 cursor-pointer transition-all"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>ثبت وضعیت جدید و درج تاریخ در لاگ</span>
                  </button>
                </div>
              )}

              {/* تاریخچه (لاگ) تغییرات سند همراه با دکمه حذف برای هر لاگ */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span className="flex items-center gap-1 font-bold">
                    <History className="w-3 h-3 text-sky-400" />
                    تاریخچه تغییرات سند ({docLogs.length.toLocaleString('fa-IR')})
                  </span>
                </div>

                {docLogs.length === 0 ? (
                  <p className="text-[10px] text-slate-500 bg-black/25 rounded-xl p-2 text-center">
                    هنوز تغییری در وضعیت سند ثبت نشده است. با هر تغییر، تاریخ دقیق اینجا ثبت می‌شود.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
                    {docLogs.map((log) => (
                      <div
                        key={log.id}
                        className="flex items-start justify-between gap-2 p-2 rounded-xl bg-black/35 border border-white/10 text-[10px]"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="font-bold text-slate-100">
                            {log.previousStatus ? (
                              <span>
                                از <span className="text-slate-400">«{log.previousStatus}»</span> به{' '}
                                <span className="text-emerald-300">«{log.newStatus}»</span>
                              </span>
                            ) : (
                              <span className="text-emerald-300">ثبت: «{log.newStatus}»</span>
                            )}
                          </div>
                          {log.note && (
                            <span className="block text-[9.5px] text-slate-400">{log.note}</span>
                          )}
                          <span className="text-[9px] text-sky-300/90 flex items-center gap-1 font-mono">
                            <Clock className="w-2.5 h-2.5" />
                            {log.changedAt}
                          </span>
                        </div>

                        {onUpdate && (
                          <button
                            type="button"
                            onClick={() => handleDeleteDocLog(log.id)}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 text-rose-400 hover:text-rose-200 transition-colors shrink-0 cursor-pointer"
                            title="حذف این لاگ"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* کارت شاخص‌های اقتصادی در زمان ثبت */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-sky-950/20 to-purple-950/30 border border-indigo-500/25 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-sky-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                  شاخص‌های زمان خرید و ثبت
                </span>
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {analysis.purchaseDateLabel}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-xs">
                <div className="p-2 rounded-xl bg-black/40 border border-white/10">
                  <span className="text-[9.5px] text-slate-400 flex items-center gap-1 mb-0.5">
                    <DollarSign className="w-3 h-3 text-emerald-400" />
                    دلار آن زمان
                  </span>
                  <span className="text-[11px] font-black text-white block">
                    {analysis.dollarAtReg.toLocaleString('fa-IR')} ت
                  </span>
                  <span className="text-[8.5px] text-slate-400 block mt-0.5">
                    امروز: {analysis.currentDollar.toLocaleString('fa-IR')}
                  </span>
                </div>

                <div className="p-2 rounded-xl bg-black/40 border border-white/10">
                  <span className="text-[9.5px] text-slate-400 flex items-center gap-1 mb-0.5">
                    <Gauge className="w-3 h-3 text-amber-400" />
                    تورم آن زمان
                  </span>
                  <span className="text-[11px] font-black text-amber-300 block">
                    {analysis.inflationAtReg.toFixed(1).replace('.', '٫')}٪
                  </span>
                  <span className="text-[8.5px] text-slate-400 block mt-0.5">
                    سالانه
                  </span>
                </div>

                <div className="p-2 rounded-xl bg-black/40 border border-white/10">
                  <span className="text-[9.5px] text-slate-400 flex items-center gap-1 mb-0.5">
                    <Coins className="w-3 h-3 text-yellow-400" />
                    طلای ۱۸ آن زمان
                  </span>
                  <span className="text-[11px] font-black text-yellow-300 block">
                    {analysis.goldAtReg.toLocaleString('fa-IR')} ت
                  </span>
                  <span className="text-[8.5px] text-slate-400 block mt-0.5">
                    امروز: {analysis.currentGold.toLocaleString('fa-IR')}
                  </span>
                </div>
              </div>

              {(analysis.maintenanceToman > 0 || analysis.incomeToman > 0) && (
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/10 text-[10px]">
                  <div className="text-rose-300">
                    هزینه نگهداری: <b>{formatTomanReadable(analysis.maintenanceToman)}</b>
                  </div>
                  <div className="text-emerald-300 text-left">
                    درآمد دریافتی: <b>{formatTomanReadable(analysis.incomeToman)}</b>
                  </div>
                </div>
              )}
            </div>

            {/* یادداشت و توضیحات */}
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                <FileText className="w-3 h-3 text-amber-400" />
                یادداشت و نکات این دارایی:
              </span>
              <p className="text-xs text-slate-200 leading-relaxed font-normal">
                {asset.note || asset.description || 'بدون یادداشت اختصاصی (توضیحاتی برای این مورد ثبت نشده است).'}
              </p>
            </div>

            {/* مشخصات اختصاصی کامل بر اساس نوع دارایی (طلا/جواهر/سکه، رمزارز، درآمد ماهانه، ملک، خودرو، ارز، طلب و...) */}
            {(() => {
              const preciousMeta = PRECIOUS_SUBTYPE_OPTIONS.find(p => p.id === asset.preciousSubType);
              const coinMeta = COIN_OPTIONS.find(c => c.id === asset.coinType);
              const walletMeta = CRYPTO_WALLET_TYPES.find(w => w.id === asset.cryptoWalletType);
              const incomeMeta = INCOME_SOURCE_OPTIONS.find(i => i.id === asset.incomeType);
              const todayParts = valuationEngine.getCurrentPersianParts();
              const alreadyConfirmedThisMonth = asset.lastConfirmedYearMonth === todayParts.yearMonthKey;
              const daysLeft = asset.monthlyPayout ? valuationEngine.getDaysUntilNextPayout(asset.payoutDayOfMonth || 1, alreadyConfirmedThisMonth) : null;

              return (
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-300 font-bold block">
                      مشخصات اختصاصی مورد:
                    </span>
                    {asset.subTypeLabel && (
                      <span className="text-[9.5px] px-2 py-0.5 rounded-full bg-white/10 text-slate-200 font-semibold">
                        {asset.subTypeLabel}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    {asset.category === 'vehicle' && (
                      <>
                        {asset.brand && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">برند:</span>
                            <span className="font-bold text-white">{asset.brand}</span>
                          </div>
                        )}
                        {asset.model && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">مدل:</span>
                            <span className="font-bold text-white truncate max-w-[100px]">{asset.model}</span>
                          </div>
                        )}
                        {asset.year && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">سال ساخت:</span>
                            <span className="font-bold text-white">{asset.year}</span>
                          </div>
                        )}
                        {asset.mileageKm !== undefined && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">کارکرد:</span>
                            <span className="font-bold text-white">{asset.mileageKm.toLocaleString('fa-IR')} کیلومتر</span>
                          </div>
                        )}
                      </>
                    )}

                    {asset.category === 'property' && (
                      <>
                        {asset.propertyType && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">نوع ملک:</span>
                            <span className="font-bold text-white">{asset.propertyType}</span>
                          </div>
                        )}
                        {asset.city && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">شهر:</span>
                            <span className="font-bold text-white">{asset.city}</span>
                          </div>
                        )}
                        {asset.district && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">منطقه:</span>
                            <span className="font-bold text-white">{asset.district}</span>
                          </div>
                        )}
                        {asset.propertyAreaM2 && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">متراژ:</span>
                            <span className="font-bold text-white">{asset.propertyAreaM2} متر مربع</span>
                          </div>
                        )}
                        {asset.propertyMonthlyRent && asset.propertyMonthlyRent > 0 && (
                          <div className="col-span-2 flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">اجاره ماهانه دریافتی:</span>
                            <span className="font-bold text-emerald-300">
                              {(Math.round(asset.propertyMonthlyRent / 10)).toLocaleString('fa-IR')} تومان
                            </span>
                          </div>
                        )}
                      </>
                    )}

                    {asset.category === 'gold' && (
                      <>
                        {preciousMeta && (
                          <div className="col-span-2 flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">نوع دارایی گرانبها:</span>
                            <span className="font-bold text-amber-300">{preciousMeta.label}</span>
                          </div>
                        )}
                        {coinMeta && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">نوع سکه:</span>
                            <span className="font-bold text-white truncate max-w-[115px]">{coinMeta.label}</span>
                          </div>
                        )}
                        {asset.coinCount && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">تعداد سکه:</span>
                            <span className="font-bold text-white">{asset.coinCount.toLocaleString('fa-IR')} عدد</span>
                          </div>
                        )}
                        {asset.otherMetalName && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">فلز:</span>
                            <span className="font-bold text-white">{asset.otherMetalName}</span>
                          </div>
                        )}
                        {asset.stoneType && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">سنگ قیمتی:</span>
                            <span className="font-bold text-white">{asset.stoneType}</span>
                          </div>
                        )}
                        {asset.caratWeight && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">وزن جواهر:</span>
                            <span className="font-bold text-white">{asset.caratWeight} قیراط</span>
                          </div>
                        )}
                        {asset.goldGrams && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">وزن:</span>
                            <span className="font-bold text-white">{asset.goldGrams} گرم</span>
                          </div>
                        )}
                        {asset.goldCarat && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">عیار:</span>
                            <span className="font-bold text-white">{asset.goldCarat} عیار</span>
                          </div>
                        )}
                        {asset.assayCode && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">کد ری‌گیری:</span>
                            <span className="font-bold text-white font-mono">{asset.assayCode}</span>
                          </div>
                        )}
                        {asset.storageLocation && (
                          <div className="col-span-2 flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">محل نگهداری:</span>
                            <span className="font-bold text-sky-300">{asset.storageLocation}</span>
                          </div>
                        )}
                      </>
                    )}

                    {asset.category === 'crypto' && (
                      <>
                        {asset.cryptoSymbol && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">نماد رمزارز:</span>
                            <span className="font-bold text-pink-300 font-mono">{asset.cryptoSymbol}</span>
                          </div>
                        )}
                        {asset.cryptoAmount !== undefined && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">تعداد واحد:</span>
                            <span className="font-bold text-white font-mono">{asset.cryptoAmount.toLocaleString('en-US')}</span>
                          </div>
                        )}
                        {asset.cryptoNetwork && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">شبکه انتقال:</span>
                            <span className="font-bold text-sky-300 font-mono">{asset.cryptoNetwork}</span>
                          </div>
                        )}
                        {asset.cryptoBuyPriceUsd !== undefined && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">قیمت خرید واحد:</span>
                            <span className="font-bold text-white font-mono">${asset.cryptoBuyPriceUsd}</span>
                          </div>
                        )}
                        {(walletMeta || asset.cryptoWalletName) && (
                          <div className="col-span-2 flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">کیف‌پول / صرافی:</span>
                            <span className="font-bold text-white">
                              {walletMeta?.label}{asset.cryptoWalletName ? ` (${asset.cryptoWalletName})` : ''}
                            </span>
                          </div>
                        )}
                        {asset.cryptoStakingApr !== undefined && asset.cryptoStakingApr > 0 && (
                          <div className="col-span-2 flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">سود استیکینگ سالانه:</span>
                            <span className="font-bold text-emerald-300">{asset.cryptoStakingApr}٪</span>
                          </div>
                        )}
                      </>
                    )}

                    {(asset.category === 'contract' || asset.category === 'business') && (
                      <>
                        {incomeMeta && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">مدل کسب‌وکار/درآمد:</span>
                            <span className="font-bold text-indigo-300">{incomeMeta.label}</span>
                          </div>
                        )}
                        {asset.businessName && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">کسب‌وکار / کارفرما:</span>
                            <span className="font-bold text-white truncate max-w-[115px]">{asset.businessName}</span>
                          </div>
                        )}
                        {asset.monthlyPayout && asset.monthlyPayout > 0 && (
                          <div className="col-span-2 flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">ورودی ثابت ماهانه:</span>
                            <span className="font-bold text-emerald-400">
                              {(Math.round(asset.monthlyPayout / 10)).toLocaleString('fa-IR')} تومان
                            </span>
                          </div>
                        )}
                        {asset.monthlyPayout && asset.monthlyPayout > 0 && (
                          <div className="col-span-2 p-2 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-[10.5px]">
                              <BellRing className={`w-3.5 h-3.5 ${asset.autoAddToAssetsMonthly ? 'text-emerald-400' : 'text-slate-400'}`} />
                              <div>
                                <span className="font-bold text-white block">
                                  تایمر ماهانه: {asset.autoAddToAssetsMonthly ? 'فعال' : 'غیرفعال'} (روز {asset.payoutDayOfMonth || 1} هر ماه)
                                </span>
                                <span className="text-[9.5px] text-slate-300">
                                  {alreadyConfirmedThisMonth
                                    ? `وضعیت این ماه (${todayParts.yearMonthKey}) ثبت شده · ${daysLeft} روز تا سررسید بعدی`
                                    : daysLeft === 0
                                      ? 'امروز روز سررسید ماهانه است'
                                      : `${daysLeft} روز تا سررسید و پیام تایید در صفحه خانه`}
                                </span>
                              </div>
                            </div>
                            {onUpdate && (
                              <button
                                type="button"
                                onClick={() => onUpdate({ ...asset, autoAddToAssetsMonthly: !asset.autoAddToAssetsMonthly })}
                                className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white shrink-0 cursor-pointer"
                              >
                                {asset.autoAddToAssetsMonthly ? 'خاموش کن' : 'فعال کن'}
                              </button>
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {asset.category === 'bank' && (
                      <>
                        {asset.bankName && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">نام بانک:</span>
                            <span className="font-bold text-white">{asset.bankName}</span>
                          </div>
                        )}
                        {asset.bankInterestRate !== undefined && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">سود سالانه:</span>
                            <span className="font-bold text-emerald-300">{asset.bankInterestRate}٪</span>
                          </div>
                        )}
                      </>
                    )}

                    {asset.category === 'stock' && (
                      <>
                        {asset.stockSymbol && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">نماد:</span>
                            <span className="font-bold text-teal-300">{asset.stockSymbol}</span>
                          </div>
                        )}
                        {asset.stockUnits !== undefined && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">تعداد واحد:</span>
                            <span className="font-bold text-white">{asset.stockUnits.toLocaleString('fa-IR')}</span>
                          </div>
                        )}
                        {asset.brokerName && (
                          <div className="col-span-2 flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">کارگزاری:</span>
                            <span className="font-bold text-white">{asset.brokerName}</span>
                          </div>
                        )}
                      </>
                    )}

                    {asset.category === 'currency' && (
                      <>
                        {asset.currencyCode && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">نوع ارز:</span>
                            <span className="font-bold text-lime-300 font-mono">{asset.currencyCode}</span>
                          </div>
                        )}
                        {asset.currencyAmount !== undefined && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">مقدار ارز:</span>
                            <span className="font-bold text-white font-mono">{asset.currencyAmount.toLocaleString('en-US')}</span>
                          </div>
                        )}
                      </>
                    )}

                    {asset.category === 'receivable' && (
                      <>
                        {asset.debtorName && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">طرف حساب:</span>
                            <span className="font-bold text-white">{asset.debtorName}</span>
                          </div>
                        )}
                        {asset.dueDate && (
                          <div className="flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">تاریخ سررسید:</span>
                            <span className="font-bold text-amber-300">{asset.dueDate}</span>
                          </div>
                        )}
                        {asset.chequeNumber && (
                          <div className="col-span-2 flex justify-between p-1.5 rounded-lg bg-black/25">
                            <span className="text-slate-400">شماره چک / سفته:</span>
                            <span className="font-bold text-white font-mono">{asset.chequeNumber}</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* سوابق واریزهای تاییدشده ماهانه (در صورت وجود) */}
                  {asset.incomeLogs && asset.incomeLogs.length > 0 && (
                    <div className="pt-2 border-t border-white/10 space-y-1">
                      <span className="text-[10px] font-bold text-emerald-300 block">
                        سوابق تایید واریز ماهانه ({asset.incomeLogs.length.toLocaleString('fa-IR')}):
                      </span>
                      <div className="space-y-1 max-h-24 overflow-y-auto">
                        {asset.incomeLogs.map(ilog => (
                          <div key={ilog.id} className="flex items-center justify-between text-[9.5px] p-1.5 rounded-lg bg-black/30">
                            <span className={ilog.status === 'confirmed' ? 'text-emerald-300' : 'text-slate-400'}>
                              {ilog.status === 'confirmed'
                                ? `تایید ${ilog.yearMonth}: +${formatTomanReadable(Math.round(ilog.amount / 10))} (${ilog.targetAssetName})`
                                : `رد شده در ${ilog.yearMonth}`}
                            </span>
                            <span className="text-slate-500 font-mono">{ilog.confirmedAt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* دکمه‌های پایین */}
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`آیا از حذف دارایی «${asset.name}» مطمئن هستید؟`)) {
                    onDelete(asset.id);
                    onClose();
                  }
                }}
                className="flex-1 py-2.5 px-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 hover:bg-rose-500/25 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف این مورد</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 px-3 rounded-xl bg-white/10 border border-white/20 hover:bg-white/15 text-white font-bold text-xs active:scale-95 transition-all cursor-pointer"
              >
                بستن پنجره
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* صفحه جدید نمودار سود و زیان در طول زمان (بازشونده با کلیک روی دکمه درصد) */}
      {showChartPage && (
        <AssetProfitChartView
          asset={asset}
          analysis={analysis}
          onBack={() => setShowChartPage(false)}
        />
      )}
    </>
  );
};

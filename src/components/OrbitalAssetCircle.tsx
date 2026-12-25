import React, { useState, useMemo, useEffect, useRef } from 'react';
import { AssetItem, AssetCategory, BankTransaction } from '../types';
import { AssetDetailModal } from './AssetDetailModal';
import { getOwnershipConfig } from '../utils/ownership';
import { triggerWheelTick, triggerFormationChime } from '../utils/hapticsAndSound';
import { VehicleBrandLogo } from './BrandVisuals';
import {
  Building2,
  Car,
  Coins,
  Landmark,
  FileText,
  TrendingUp,
  Briefcase,
  Layers,
  DollarSign,
  TrendingDown,
  Undo2,
  Plus,
  Receipt,
  HandCoins,
  Gem,
  Gamepad2,
  ArrowUpDown,
  GitMerge,
  X,
} from 'lucide-react';

interface OrbitalAssetCircleProps {
  assets: AssetItem[];
  transactions: BankTransaction[];
  resetSignal?: number;
  formationSignal?: number;
  onOpenAddModal: (category?: AssetCategory, isLocked?: boolean) => void;
  onUpdateAsset?: (asset: AssetItem) => void;
  onDeleteAsset?: (id: string) => void;
  selectedCategory?: AssetCategory | null;
  onSelectCategory?: (category: AssetCategory | null) => void;
  onDrillDownCategory?: (category: AssetCategory) => void;
}

type SortMode = 'desc' | 'asc' | 'custom';

interface SlotNode {
  id: string;
  category?: AssetCategory;
  item?: AssetItem;
  isAddSlot?: boolean;
  isFirstAddSlot?: boolean;
  isBackSlot?: boolean;
  name: string;
  shortName: string;
  value: number;
  percentage: number;
  growthPct: number;
  twoDayPct: number;
  color: string;
  glowColor: string;
  icon: React.ElementType;
  startAngleDeg: number;
  endAngleDeg: number;
  midAngleDeg: number;
  items?: AssetItem[];
  ownershipLabel?: string;
}

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startAngleDeg: number,
  endAngleDeg: number
) {
  const sweep = endAngleDeg - startAngleDeg;
  if (sweep >= 359.99) {
    const p1 = polarToCartesian(cx, cy, radius, startAngleDeg);
    const p2 = polarToCartesian(cx, cy, radius, startAngleDeg + 180);
    return `M ${p1.x} ${p1.y} A ${radius} ${radius} 0 1 1 ${p2.x} ${p2.y} A ${radius} ${radius} 0 1 1 ${p1.x} ${p1.y}`;
  }
  const start = polarToCartesian(cx, cy, radius, endAngleDeg);
  const end = polarToCartesian(cx, cy, radius, startAngleDeg);
  const largeArcFlag = sweep <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

function describeReadableTextArc(
  cx: number,
  cy: number,
  radius: number,
  startAngleDeg: number,
  endAngleDeg: number
) {
  const sweep = endAngleDeg - startAngleDeg;
  const mid = (((startAngleDeg + endAngleDeg) / 2) % 360 + 360) % 360;
  const largeArcFlag = sweep <= 180 ? '0' : '1';
  if (mid > 90 && mid < 270) {
    const start = polarToCartesian(cx, cy, radius, endAngleDeg);
    const end = polarToCartesian(cx, cy, radius, startAngleDeg);
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
  }
  const start = polarToCartesian(cx, cy, radius, startAngleDeg);
  const end = polarToCartesian(cx, cy, radius, endAngleDeg);
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
}

const ANCHOR_COORDS = [
  { x: 352, y: 4 },   // 0: بالا راست (RTL col 0)
  { x: 210, y: 4 },   // 1: بالا وسط (RTL col 1)
  { x: 68, y: 4 },    // 2: بالا چپ (RTL col 2)
  { x: 352, y: 416 }, // 3: پایین راست (RTL col 0)
  { x: 210, y: 416 }, // 4: پایین وسط (RTL col 1)
  { x: 68, y: 416 },  // 5: پایین چپ (RTL col 2)
];

// تخصیص بهینه‌ترین لنگرهای آزاد به لایه‌ها تا خط‌چین‌ها کمترین طول را داشته باشند
function assignOptimalAnchors(
  slots: SlotNode[],
  cx: number,
  cy: number,
  ringRadius: number,
  reservedBackAnchor: number | null,
  lockedMap: Record<string, number> | null
): (SlotNode & { anchorIndex: number })[] {
  const backSlot = slots.find((s) => s.isBackSlot);
  const availableAnchors = [0, 1, 2, 3, 4, 5].filter(
    (a) => !(backSlot && reservedBackAnchor !== null && a === reservedBackAnchor)
  );

  // هنگام کشیدن (درگ) جایگاه ۶ دکمه ثابت می‌ماند تا بعد از رها شدن (Drop) جابه‌جا شوند
  if (lockedMap) {
    const used = new Set<number>();
    const withLocked = slots.map((s) => {
      if (s.isBackSlot && reservedBackAnchor !== null) {
        used.add(reservedBackAnchor);
        return { ...s, anchorIndex: reservedBackAnchor };
      }
      const lockedIdx = lockedMap[s.id];
      if (lockedIdx !== undefined && !used.has(lockedIdx)) {
        used.add(lockedIdx);
        return { ...s, anchorIndex: lockedIdx };
      }
      return { ...s, anchorIndex: -1 };
    });
    const free = [0, 1, 2, 3, 4, 5].filter((a) => !used.has(a));
    let fPtr = 0;
    return withLocked.map((s) =>
      s.anchorIndex === -1 ? { ...s, anchorIndex: free[fPtr++] ?? 0 } : s
    );
  }

  const valued = slots.filter((s) => !s.isBackSlot && !s.isAddSlot && s.value > 0);
  const empty = slots.filter((s) => !s.isBackSlot && (s.isAddSlot || s.value <= 0));

  const pts = valued.map((s) => polarToCartesian(cx, cy, ringRadius + 16, s.midAngleDeg));
  const distMatrix = pts.map((p) =>
    availableAnchors.map((a) => {
      const anc = ANCHOR_COORDS[a];
      return Math.hypot(p.x - anc.x, p.y - anc.y);
    })
  );

  let bestScore = Infinity;
  let bestLocalAssign: number[] = valued.map((_, i) => i);
  const used = new Array(availableAnchors.length).fill(false);
  const currentAssign = new Array(valued.length).fill(0);

  function search(idx: number, accScore: number) {
    if (accScore >= bestScore) return;
    if (idx === valued.length) {
      bestScore = accScore;
      bestLocalAssign = [...currentAssign];
      return;
    }
    for (let i = 0; i < availableAnchors.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      currentAssign[idx] = i;
      search(idx + 1, accScore + distMatrix[idx][i]);
      used[i] = false;
    }
  }

  if (valued.length > 0 && availableAnchors.length >= valued.length) {
    search(0, 0);
  }

  const chosenAnchors = bestLocalAssign.map((li) => availableAnchors[li]);
  const chosenSet = new Set(chosenAnchors);
  const remainingAnchors = availableAnchors.filter((a) => !chosenSet.has(a));

  const result: (SlotNode & { anchorIndex: number })[] = [];
  if (backSlot && reservedBackAnchor !== null) {
    result.push({ ...backSlot, anchorIndex: reservedBackAnchor });
  }
  valued.forEach((s, i) => result.push({ ...s, anchorIndex: chosenAnchors[i] ?? 0 }));
  empty.forEach((s, i) => result.push({ ...s, anchorIndex: remainingAnchors[i] ?? 0 }));

  return result;
}

// رسم خط‌چین با کمترین تعداد زاویه ۹۰ درجه و فاصله اختصاصی هر لاین تا هنگام چرخش هیچ دو خطی روی هم نیفتند
function buildOrthogonal90Path(
  cx: number,
  cy: number,
  ringRadius: number,
  midAngleDeg: number,
  anchorIndex: number,
  sideLaneRank: number,
  topRowRank: number
): string {
  const anchor = ANCHOR_COORDS[anchorIndex] || ANCHOR_COORDS[0];
  const isTop = anchorIndex < 3;
  const normRaw = ((midAngleDeg % 360) + 360) % 360;

  // توقف دقیق روی لبه بیرونی هلال
  const attachPt = polarToCartesian(cx, cy, ringRadius + 15, normRaw);
  const railY = isTop ? 10 + topRowRank * 6 : 410 - topRowRank * 6;

  // حالت کلاهک بالا یا پایین (حداقل زاویه بدون رفتن به کناره‌ها): فقط وقتی مسیر عمودی از بیرون دایره آزاد است
  const isDirectTopZone =
    isTop &&
    attachPt.y < cy - 118 &&
    Math.abs(attachPt.x - cx) < 90;
  const isDirectBottomZone =
    !isTop &&
    attachPt.y > cy + 118 &&
    Math.abs(attachPt.x - cx) < 90;

  if (isDirectTopZone || isDirectBottomZone) {
    // اگر تقریباً هم‌راستای دکمه باشد تنها ۱ خط یا ۱ پله کوچک ۹۰ درجه کافی است
    if (Math.abs(anchor.x - attachPt.x) < 4) {
      return `M ${anchor.x} ${anchor.y} V ${attachPt.y.toFixed(1)}`;
    }
    return `M ${anchor.x} ${anchor.y} V ${railY} H ${attachPt.x.toFixed(1)} V ${attachPt.y.toFixed(1)}`;
  }

  // کانال عمودی سمت چپ یا راست با رتبه یکتا (sideLaneRank) تا خط‌چین‌ها در حین چرخش هرگز روی هم نیفتند
  const useRightSide = attachPt.x >= cx;
  const channelX = useRightSide
    ? cx + ringRadius + 20 + sideLaneRank * 6.5
    : cx - (ringRadius + 20 + sideLaneRank * 6.5);

  // اگر ارتفاع دکمه تقریباً یا بدون نیاز به V کوتاه بود
  if (Math.abs(railY - anchor.y) < 3) {
    return `M ${anchor.x} ${anchor.y} H ${channelX.toFixed(1)} V ${attachPt.y.toFixed(1)} H ${attachPt.x.toFixed(1)}`;
  }

  return `M ${anchor.x} ${anchor.y} V ${railY} H ${channelX.toFixed(1)} V ${attachPt.y.toFixed(1)} H ${attachPt.x.toFixed(1)}`;
}

function formatCompactSixChars(rials: number): { numText: string; unitText: string } {
  const toman = Math.round(rials / 10);
  if (toman >= 1_000_000_000) {
    const b = (toman / 1_000_000_000).toFixed(2).replace('.', ',');
    return { numText: b.slice(0, 6), unitText: 'م.د' };
  }
  if (toman >= 1_000_000) {
    const m = (toman / 1_000_000).toFixed(2).replace('.', ',');
    return { numText: m.slice(0, 6), unitText: 'م.ت' };
  }
  if (toman >= 1_000) {
    const k = Math.round(toman / 1_000).toString();
    return { numText: k.slice(0, 6), unitText: 'ه.ت' };
  }
  return { numText: toman.toString().slice(0, 6), unitText: 'ت' };
}

function calcGrowthPct(items: AssetItem[]): number {
  let totalNow = 0;
  let totalBuy = 0;
  for (const a of items) {
    totalNow += a.estimatedValue || 0;
    totalBuy += a.purchasePrice && a.purchasePrice > 0 ? a.purchasePrice : a.estimatedValue || 0;
  }
  if (totalBuy <= 0) return 0;
  return ((totalNow - totalBuy) / totalBuy) * 100;
}

function calcTwoDayPct(items: AssetItem[]): number {
  let totalNow = 0;
  let total2d = 0;
  for (const a of items) {
    totalNow += a.estimatedValue || 0;
    if (a.twoDaysAgoValue && a.twoDaysAgoValue > 0) {
      total2d += a.twoDaysAgoValue;
    } else if (a.purchasePrice && a.purchasePrice > 0) {
      total2d += a.estimatedValue / (1 + Math.max(-0.08, Math.min(0.08, ((a.estimatedValue - a.purchasePrice) / a.purchasePrice) * 0.12)));
    } else {
      total2d += a.estimatedValue || 0;
    }
  }
  if (total2d <= 0) return 0;
  return ((totalNow - total2d) / total2d) * 100;
}

function getCategoryShade(baseHex: string, index: number): { color: string; glow: string } {
  const opacities = ['ff', 'd9', 'b3', '8c', 'cc'];
  const alpha = opacities[index % opacities.length];
  return {
    color: `${baseHex}${alpha}`,
    glow: `${baseHex}aa`,
  };
}

export const CATEGORY_CONFIG: Record<
  AssetCategory,
  { label: string; shortLabel: string; color: string; glowColor: string; icon: React.ElementType }
> = {
  property: { label: 'املاک و مسکن', shortLabel: 'املاک', color: '#a855f7', glowColor: 'rgba(168, 85, 247, 0.72)', icon: Building2 },
  gold: { label: 'طلا، سکه و فلزات', shortLabel: 'طلا', color: '#fbbf24', glowColor: 'rgba(251, 191, 36, 0.75)', icon: Gem },
  vehicle: { label: 'وسایل نقلیه', shortLabel: 'نقلیه', color: '#38bdf8', glowColor: 'rgba(56, 189, 248, 0.72)', icon: Car },
  bank: { label: 'بانک و نقدینگی', shortLabel: 'بانک', color: '#10b981', glowColor: 'rgba(16, 185, 129, 0.72)', icon: Landmark },
  crypto: { label: 'رمزارز', shortLabel: 'رمزارز', color: '#06b6d4', glowColor: 'rgba(6, 182, 212, 0.72)', icon: Coins },
  stock: { label: 'بورس و صندوق', shortLabel: 'بورس', color: '#3b82f6', glowColor: 'rgba(59, 130, 246, 0.72)', icon: TrendingUp },
  currency: { label: 'ارز خارجی', shortLabel: 'ارز', color: '#f97316', glowColor: 'rgba(249, 115, 22, 0.72)', icon: DollarSign },
  business: { label: 'تجهیزات و ابزار', shortLabel: 'ابزار', color: '#f43f5e', glowColor: 'rgba(244, 63, 94, 0.72)', icon: Briefcase },
  contract: { label: 'کسب‌وکار', shortLabel: 'کسب‌وکار', color: '#818cf8', glowColor: 'rgba(129, 140, 248, 0.72)', icon: FileText },
  receivable: { label: 'طلب و چک', shortLabel: 'طلب', color: '#14b8a6', glowColor: 'rgba(20, 184, 166, 0.72)', icon: HandCoins },
  expenses: { label: 'هزینه‌ها', shortLabel: 'هزینه', color: '#ef4444', glowColor: 'rgba(239, 68, 68, 0.72)', icon: Receipt },
  entertainment: { label: 'تفریحات', shortLabel: 'تفریحات', color: '#ec4899', glowColor: 'rgba(236, 72, 153, 0.72)', icon: Gamepad2 },
  other: { label: 'سایر دارایی‌ها', shortLabel: 'سایر', color: '#94a3b8', glowColor: 'rgba(148, 163, 184, 0.65)', icon: Layers },
};

const CORE_SIX_CATEGORIES: AssetCategory[] = ['property', 'gold', 'vehicle', 'bank', 'crypto', 'contract'];

export const OrbitalAssetCircle: React.FC<OrbitalAssetCircleProps> = ({
  assets,
  resetSignal = 0,
  formationSignal = 0,
  onOpenAddModal,
  onUpdateAsset,
  onDeleteAsset,
  selectedCategory: externalSelectedCategory,
  onSelectCategory,
}) => {
  const [internalCat, setInternalCat] = useState<AssetCategory | null>(null);
  const [backAnchorIndex, setBackAnchorIndex] = useState<number>(0);

  const activeCat = externalSelectedCategory !== undefined ? externalSelectedCategory : internalCat;
  const setActiveCat = (cat: AssetCategory | null, anchorIdx?: number) => {
    if (anchorIdx !== undefined) setBackAnchorIndex(anchorIdx);
    setInternalCat(cat);
    onSelectCategory?.(cat);
  };

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<AssetItem | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('desc');
  const [rotationOffset, setRotationOffset] = useState<number>(0);
  const [isDraggingRing, setIsDraggingRing] = useState(false);
  const [lockedAnchorMap, setLockedAnchorMap] = useState<Record<string, number> | null>(null);
  const [draggedSlotId, setDraggedSlotId] = useState<string | null>(null);
  const [mergePair, setMergePair] = useState<{ first: SlotNode; second: SlotNode } | null>(null);
  const [formationProgress, setFormationProgress] = useState(1);

  const lastAngleRef = useRef(0);
  const accumulatedTickDegRef = useRef(0);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    setActiveCat(null);
    setHoveredId(null);
  }, [resetSignal]);

  useEffect(() => {
    if (formationSignal === 0) return;
    triggerFormationChime();
    setFormationProgress(0.05);
    const start = performance.now();
    let rafId = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 780);
      const eased = 1 - Math.pow(1 - t, 3);
      setFormationProgress(eased);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [formationSignal]);

  const totalWealth = useMemo(
    () => assets.reduce((sum, a) => sum + (a.estimatedValue || 0), 0),
    [assets]
  );

  const overallGrowthPct = useMemo(() => calcGrowthPct(assets), [assets]);
  const overallTwoDayPct = useMemo(() => calcTwoDayPct(assets), [assets]);

  const cx = 210;
  const cy = 210;
  const ringRadius = 152;

  const level1RawSlots: SlotNode[] = useMemo(() => {
    const grouped = new Map<AssetCategory, AssetItem[]>();
    for (const a of assets) {
      const list = grouped.get(a.category) || [];
      list.push(a);
      grouped.set(a.category, list);
    }

    const activeCats = Array.from(grouped.keys());
    const orderedCats: AssetCategory[] = [...activeCats];
    for (const c of CORE_SIX_CATEGORIES) {
      if (orderedCats.length >= 6) break;
      if (!orderedCats.includes(c)) orderedCats.push(c);
    }
    const sixCats = orderedCats.slice(0, 6);

    let firstAddAssigned = false;
    const rawNodes: SlotNode[] = sixCats.map((cat) => {
      const catItems = grouped.get(cat) || [];
      const val = catItems.reduce((s, x) => s + (x.estimatedValue || 0), 0);
      const cfg = CATEGORY_CONFIG[cat] || CATEGORY_CONFIG.other;
      const isAdd = catItems.length === 0;
      const isFirstAdd = isAdd && !firstAddAssigned;
      if (isFirstAdd) firstAddAssigned = true;

      return {
        id: cat,
        category: cat,
        isAddSlot: isAdd,
        isFirstAddSlot: isFirstAdd,
        name: cfg.label,
        shortName: cfg.shortLabel,
        value: val,
        percentage: totalWealth > 0 ? (val / totalWealth) * 100 : 0,
        growthPct: calcGrowthPct(catItems),
        twoDayPct: calcTwoDayPct(catItems),
        color: cfg.color,
        glowColor: cfg.glowColor,
        icon: cfg.icon,
        startAngleDeg: 0,
        endAngleDeg: 0,
        midAngleDeg: 0,
        items: catItems,
      };
    });

    if (sortMode === 'desc') rawNodes.sort((a, b) => b.value - a.value);
    else if (sortMode === 'asc') rawNodes.sort((a, b) => a.value - b.value);

    const valued = rawNodes.filter((n) => n.value > 0);
    const totalValued = valued.reduce((s, n) => s + n.value, 0);
    let cursor = rotationOffset;
    const gap = valued.length > 1 ? 0.6 : 0;
    const usable = 360 * formationProgress - gap * valued.length;

    return rawNodes.map((n) => {
      if (n.value <= 0 || totalValued <= 0) {
        return { ...n, startAngleDeg: 0, endAngleDeg: 0, midAngleDeg: 0 };
      }
      const sweep = Math.max(8, (n.value / totalValued) * Math.max(30, usable));
      const start = cursor;
      const end = cursor + sweep;
      cursor = end + gap;
      return { ...n, startAngleDeg: start, endAngleDeg: end, midAngleDeg: (start + end) / 2 };
    });
  }, [assets, totalWealth, sortMode, rotationOffset, formationProgress]);

  const level2RawSlots: SlotNode[] = useMemo(() => {
    if (!activeCat) return [];
    const catItems = assets.filter((a) => a.category === activeCat);
    const catTotal = catItems.reduce((s, x) => s + (x.estimatedValue || 0), 0);
    const cfg = CATEGORY_CONFIG[activeCat] || CATEGORY_CONFIG.other;

    let sortedItems = [...catItems];
    if (sortMode === 'desc') sortedItems.sort((a, b) => b.estimatedValue - a.estimatedValue);
    else if (sortMode === 'asc') sortedItems.sort((a, b) => a.estimatedValue - b.estimatedValue);

    // ۵ جایگاه دیگر برای زیرمجموعه‌ها + ۱ جایگاه رزرو شده برای دکمه بازگشتِ همین دسته‌بندی
    const picked = sortedItems.slice(0, 5);
    let firstAddAssigned = false;

    const backNode: SlotNode = {
      id: `back-${activeCat}`,
      category: activeCat,
      isBackSlot: true,
      name: `بازگشت از ${cfg.shortLabel}`,
      shortName: `بازگشت (${cfg.shortLabel})`,
      value: catTotal,
      percentage: 100,
      growthPct: calcGrowthPct(catItems),
      twoDayPct: calcTwoDayPct(catItems),
      color: cfg.color,
      glowColor: cfg.glowColor,
      icon: Undo2,
      startAngleDeg: 0,
      endAngleDeg: 0,
      midAngleDeg: 0,
    };

    const fiveSubSlots: SlotNode[] = Array.from({ length: 5 }, (_, idx) => {
      const item = picked[idx];
      if (!item) {
        const isFirstAdd = !firstAddAssigned;
        if (isFirstAdd) firstAddAssigned = true;
        return {
          id: `add-${activeCat}-${idx}`,
          category: activeCat,
          isAddSlot: true,
          isFirstAddSlot: isFirstAdd,
          name: `افزودن ${cfg.shortLabel}`,
          shortName: 'افزودن',
          value: 0,
          percentage: 0,
          growthPct: 0,
          twoDayPct: 0,
          color: cfg.color,
          glowColor: cfg.glowColor,
          icon: Plus,
          startAngleDeg: 0,
          endAngleDeg: 0,
          midAngleDeg: 0,
        };
      }
      const shade = getCategoryShade(cfg.color, idx);
      const own = getOwnershipConfig(item.ownership);
      return {
        id: item.id,
        category: activeCat,
        item,
        isAddSlot: false,
        name: item.name,
        shortName: item.name.slice(0, 12),
        value: item.estimatedValue,
        percentage: catTotal > 0 ? (item.estimatedValue / catTotal) * 100 : 0,
        growthPct: calcGrowthPct([item]),
        twoDayPct: calcTwoDayPct([item]),
        color: shade.color,
        glowColor: shade.glow,
        icon: cfg.icon,
        ownershipLabel: own.shortLabel,
        startAngleDeg: 0,
        endAngleDeg: 0,
        midAngleDeg: 0,
      };
    });

    const valued = fiveSubSlots.filter((s) => !s.isAddSlot && s.value > 0);
    const totalValued = valued.reduce((s, n) => s + n.value, 0);
    let cursor = rotationOffset;
    const gap = valued.length > 1 ? 0.6 : 0;
    const usable = 360 * formationProgress - gap * valued.length;

    const placedSubSlots = fiveSubSlots.map((n) => {
      if (n.isAddSlot || n.value <= 0 || totalValued <= 0) return n;
      const sweep = Math.max(8, (n.value / totalValued) * Math.max(30, usable));
      const start = cursor;
      const end = cursor + sweep;
      cursor = end + gap;
      return { ...n, startAngleDeg: start, endAngleDeg: end, midAngleDeg: (start + end) / 2 };
    });

    return [backNode, ...placedSubSlots];
  }, [activeCat, assets, sortMode, rotationOffset, formationProgress]);

  const rawSlots = activeCat ? level2RawSlots : level1RawSlots;

  const currentSlots = useMemo(
    () =>
      assignOptimalAnchors(
        rawSlots,
        cx,
        cy,
        ringRadius,
        activeCat ? backAnchorIndex : null,
        lockedAnchorMap
      ),
    [rawSlots, cx, cy, ringRadius, activeCat, backAnchorIndex, lockedAnchorMap]
  );

  const hoveredSlot = currentSlots.find((s) => s.id === hoveredId) || null;
  const activeAmbientColor =
    hoveredSlot?.color || (activeCat ? CATEGORY_CONFIG[activeCat]?.color : '#38bdf8');

  // چرخش زنده هنگام درگ: دکمه‌ها قفل و ثابت می‌مانند تا خط‌چین‌ها دنبال سهم بروند، سپس هنگام رها کردن جابه‌جا می‌شوند
  const handleRingPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const rx = rect.left + rect.width / 2;
    const ry = rect.top + rect.height / 2;
    lastAngleRef.current = (Math.atan2(e.clientY - ry, e.clientX - rx) * 180) / Math.PI;
    accumulatedTickDegRef.current = 0;

    // قفل کردن جایگاه فعلی دکمه‌ها در طول درگ تا خط‌چین‌ها دنبال سهم‌ها بچرخند
    const map: Record<string, number> = {};
    currentSlots.forEach((s) => {
      map[s.id] = s.anchorIndex;
    });
    setLockedAnchorMap(map);
    setIsDraggingRing(true);

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // نادیده گرفتن
    }
  };

  const handleRingPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDraggingRing || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const rx = rect.left + rect.width / 2;
    const ry = rect.top + rect.height / 2;
    const angle = (Math.atan2(e.clientY - ry, e.clientX - rx) * 180) / Math.PI;
    let delta = angle - lastAngleRef.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    lastAngleRef.current = angle;

    accumulatedTickDegRef.current += Math.abs(delta);
    if (accumulatedTickDegRef.current >= 16) {
      accumulatedTickDegRef.current = 0;
      triggerWheelTick('soft');
    }

    setRotationOffset((prev) => (prev + delta + 360) % 360);
  };

  const handleRingPointerUp = () => {
    if (isDraggingRing) {
      setIsDraggingRing(false);
      // آزادسازی قفل تا دکمه‌ها با انیمیشن slow به نزدیک‌ترین محل جدید جابه‌جا شوند
      setLockedAnchorMap(null);
      triggerWheelTick('snap');
    }
  };

  const cycleSort = () => {
    setSortMode((prev) => (prev === 'desc' ? 'asc' : prev === 'asc' ? 'custom' : 'desc'));
  };

  const sortLabel = sortMode === 'desc' ? 'بیشترین' : sortMode === 'asc' ? 'کمترین' : 'سفارشی';

  const getButtonBoxStyle = (anchorIndex: number): React.CSSProperties => {
    const isTop = anchorIndex < 3;
    const col = anchorIndex % 3;
    const rowIndices = isTop ? [0, 1, 2] : [3, 4, 5];
    const rowSlots = rowIndices.map((ai) =>
      currentSlots.find((s) => s.anchorIndex === ai)
    );
    const hoveredColInRow = rowSlots.findIndex((s) => s && s.id === hoveredId);

    const widths =
      hoveredColInRow === -1
        ? [31.6, 31.6, 31.6]
        : [0, 1, 2].map((c) => (c === hoveredColInRow ? 46 : 24.4));

    const gapPct = 2.6;
    let rightPct = 0;
    for (let c = 0; c < col; c++) {
      rightPct += widths[c] + gapPct;
    }

    return {
      position: 'absolute',
      top: isTop ? 0 : undefined,
      bottom: !isTop ? 0 : undefined,
      right: `${rightPct}%`,
      width: `${widths[col]}%`,
      height: '58px',
    };
  };

  const hasAnyAssets = assets.length > 0;

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-between px-1 py-1 overflow-hidden transition-colors duration-500"
      style={{
        background: `radial-gradient(circle at 50% 50%, ${activeAmbientColor}24 0%, transparent 65%)`,
      }}
    >
      {/* نوار بالا: مرتب‌سازی + دکمه همیشگی افزودن */}
      <div className="w-full flex items-center justify-between gap-2 px-1 shrink-0 z-30">
        <button
          onClick={cycleSort}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-panel-interactive lg-squish text-[11px] font-semibold text-slate-200 border border-white/10"
        >
          <ArrowUpDown className="w-3.5 h-3.5 text-sky-400" />
          <span>{sortLabel}</span>
        </button>

        <button
          onClick={() => onOpenAddModal(activeCat || undefined, Boolean(activeCat))}
          className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 text-[11px] font-bold lg-squish"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>افزودن</span>
        </button>
      </div>

      {/* محدوده یکپارچه ۶ دکمه + دایره وسط */}
      <div className="relative w-full flex-1 flex items-center justify-center my-1 min-h-0">
        {currentSlots.map((slot) => {
          const isHovered = hoveredId === slot.id;
          const isDimmedAdd = slot.isAddSlot && !slot.isFirstAddSlot;
          const isTop = slot.anchorIndex < 3;
          const { numText, unitText } = formatCompactSixChars(slot.value);
          const Icon = slot.icon;
          const boxStyle = getButtonBoxStyle(slot.anchorIndex);

          return (
            <div
              key={slot.id}
              draggable={!slot.isAddSlot && !slot.isBackSlot}
              onDragStart={() => setDraggedSlotId(slot.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedSlotId && draggedSlotId !== slot.id && !slot.isAddSlot && !slot.isBackSlot) {
                  const first = currentSlots.find((s) => s.id === draggedSlotId);
                  if (first && !first.isAddSlot && !first.isBackSlot) {
                    setMergePair({ first, second: slot });
                  }
                }
                setDraggedSlotId(null);
              }}
              onMouseEnter={() => !isDimmedAdd && setHoveredId(slot.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => {
                if (isDimmedAdd) return;
                if (slot.isBackSlot) {
                  setActiveCat(null);
                } else if (slot.isAddSlot) {
                  onOpenAddModal(slot.category || activeCat || undefined, Boolean(activeCat));
                } else if (activeCat && slot.item) {
                  setSelectedAsset(slot.item);
                } else if (!activeCat && slot.category) {
                  setActiveCat(slot.category, slot.anchorIndex);
                }
              }}
              style={{
                ...boxStyle,
                backgroundColor: slot.isAddSlot ? 'rgba(255,255,255,0.04)' : `${slot.color}1c`,
                borderColor: isHovered || slot.isBackSlot ? slot.color : `${slot.color}55`,
                boxShadow: isHovered ? `0 8px 26px -4px ${slot.glowColor}` : 'none',
              }}
              className={`z-20 flex flex-col items-center justify-center rounded-2xl px-1.5 py-1.5 select-none border transition-all duration-700 ease-in-out overflow-hidden lg-squish ${
                isDimmedAdd
                  ? 'opacity-20 pointer-events-none border-dashed'
                  : slot.isAddSlot
                    ? 'cursor-pointer border-dashed opacity-95 hover:opacity-100'
                    : 'cursor-pointer'
              }`}
            >
              <div
                className="absolute inset-0 pointer-events-none transition-opacity duration-500"
                style={{
                  background: `radial-gradient(circle at ${isTop ? 'bottom' : 'top'}, ${slot.color}, transparent 75%)`,
                  opacity: isHovered ? 0.42 : slot.isBackSlot ? 0.25 : 0.16,
                }}
              />
              <div className="relative z-10 flex items-center gap-1">
                {slot.category === 'vehicle' && !slot.isAddSlot && !slot.isBackSlot ? (
                  <VehicleBrandLogo
                    name={slot.item?.name || slot.name}
                    brand={slot.item?.brand}
                    className="w-4 h-4 shrink-0"
                    color={slot.color}
                  />
                ) : (
                  <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: slot.color }} />
                )}
                {slot.isBackSlot ? (
                  <span className="text-[11px] font-extrabold text-white whitespace-nowrap">
                    بازگشت • {CATEGORY_CONFIG[slot.category || 'other']?.shortLabel}
                  </span>
                ) : !slot.isAddSlot ? (
                  <span className="text-[11.5px] font-bold text-white tabular-nums tracking-tight whitespace-nowrap">
                    {numText}
                    <span className="text-[8.5px] text-slate-300 mr-0.5">{unitText}</span>
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-slate-200 whitespace-nowrap">
                    {isDimmedAdd ? 'خالی' : 'افزودن'}
                  </span>
                )}
              </div>

              {!slot.isAddSlot && !slot.isBackSlot && (
                <div className="relative z-10 flex items-center gap-1.5 mt-0.5 whitespace-nowrap">
                  <span
                    className={`text-[9.5px] font-bold tabular-nums ${
                      slot.growthPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {slot.growthPct >= 0 ? '+' : ''}
                    {slot.growthPct.toFixed(1)}%
                  </span>
                  <span className="text-[8.5px] font-semibold text-slate-300/80 tabular-nums">
                    ۲ر: {slot.twoDayPct >= 0 ? '+' : ''}
                    {slot.twoDayPct.toFixed(1)}%
                  </span>
                  {isHovered && (
                    <span className="text-[9.5px] font-bold text-white truncate max-w-[60px]">
                      • {slot.shortName}
                    </span>
                  )}
                </div>
              )}

              {slot.isBackSlot && (
                <div className="relative z-10 text-[9px] text-slate-300 mt-0.5 tabular-nums">
                  {numText} {unitText}
                </div>
              )}
            </div>
          );
        })}

        {/* دایره بزرگ ثروت */}
        <div className="relative w-full max-w-[395px] aspect-square flex items-center justify-center py-7">
          <svg
            ref={svgRef}
            viewBox="0 0 420 420"
            className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
            onPointerDown={handleRingPointerDown}
            onPointerMove={handleRingPointerMove}
            onPointerUp={handleRingPointerUp}
            onPointerLeave={handleRingPointerUp}
          >
            <defs>
              {currentSlots.map((slot) => {
                if (slot.isBackSlot || slot.isAddSlot || slot.value <= 0) return null;
                return (
                  <path
                    key={`tp-${slot.id}`}
                    id={`arc-text-${slot.id}`}
                    d={describeReadableTextArc(cx, cy, ringRadius, slot.startAngleDeg, slot.endAngleDeg)}
                    fill="none"
                  />
                );
              })}
            </defs>

            <circle
              cx={cx}
              cy={cy}
              r={ringRadius}
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth={28}
            />

            {(() => {
              // اختصاص رتبه لاین منحصربه‌فرد در چپ، راست، بالا و پایین تا خط‌چین‌ها هنگام چرخش هرگز روی هم نیفتند
              const activeRenderSlots = currentSlots.filter(
                (s) => !s.isBackSlot && !s.isAddSlot && s.value > 0
              );
              let rightRankCounter = 0;
              let leftRankCounter = 0;
              let topRankCounter = 0;
              let bottomRankCounter = 0;

              return activeRenderSlots.map((slot) => {
                const isHovered = hoveredId === slot.id;
                const d = describeArc(cx, cy, ringRadius, slot.startAngleDeg, slot.endAngleDeg);
                const sepInner = polarToCartesian(cx, cy, ringRadius - 14.5, slot.startAngleDeg);
                const sepOuter = polarToCartesian(cx, cy, ringRadius + 14.5, slot.startAngleDeg);
                const attachPtCheck = polarToCartesian(cx, cy, ringRadius + 15, ((slot.midAngleDeg % 360) + 360) % 360);
                const isRightSide = attachPtCheck.x >= cx;
                const isTopSide = slot.anchorIndex < 3;

                const sideLaneRank = isRightSide ? rightRankCounter++ : leftRankCounter++;
                const rowLaneRank = isTopSide ? topRankCounter++ : bottomRankCounter++;

                const orthoPath = buildOrthogonal90Path(
                  cx,
                  cy,
                  ringRadius,
                  slot.midAngleDeg,
                  slot.anchorIndex,
                  sideLaneRank,
                  rowLaneRank
                );

                const { numText, unitText } = formatCompactSixChars(slot.value);

                return (
                  <g key={slot.id}>
                    {/* خط‌چین ۹۰ درجه عمودی با فاصله کامل بین لاین‌ها */}
                    <path
                      d={orthoPath}
                      fill="none"
                      stroke={slot.color}
                      strokeWidth={isHovered || isDraggingRing ? 1.9 : 1.35}
                      strokeOpacity={isHovered || isDraggingRing ? 0.92 : 0.55}
                      strokeDasharray="4 4"
                      strokeLinejoin="miter"
                      className="pointer-events-none"
                    />

                    {/* قوس رنگی سهم */}
                    <path
                      d={d}
                      fill="none"
                      stroke={slot.color}
                      strokeWidth={isHovered ? 33 : 28}
                      strokeLinecap="butt"
                      onMouseEnter={() => setHoveredId(slot.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => {
                        if (activeCat && slot.item) setSelectedAsset(slot.item);
                        else if (!activeCat && slot.category) setActiveCat(slot.category, slot.anchorIndex);
                      }}
                      className={
                        isDraggingRing
                          ? 'cursor-grabbing'
                          : 'cursor-pointer transition-[stroke-width,filter] duration-300 ease-out'
                      }
                      style={{
                        filter: isHovered ? `drop-shadow(0 0 14px ${slot.glowColor})` : 'none',
                      }}
                    />

                    {/* خط مرز جداکننده ظریف */}
                    <line
                      x1={sepInner.x}
                      y1={sepInner.y}
                      x2={sepOuter.x}
                      y2={sepOuter.y}
                      stroke="#060913"
                      strokeWidth={1.4}
                      className="pointer-events-none"
                    />

                    {/* متن داخل خود سهم و روی هلال */}
                    {slot.endAngleDeg - slot.startAngleDeg > 24 && (
                      <text
                        fill="#ffffff"
                        fontSize="9"
                        fontWeight="700"
                        dy="3"
                        className="pointer-events-none select-none"
                      >
                        <textPath
                          href={`#arc-text-${slot.id}`}
                          startOffset="50%"
                          textAnchor="middle"
                        >
                          {numText}
                          {unitText} ({slot.percentage.toFixed(0)}%)
                        </textPath>
                      </text>
                    )}
                  </g>
                );
              });
            })()}
          </svg>

          {/* مرکز دایره (همراه با حالت خالی تمیز) */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-12">
            {!hasAnyAssets ? (
              <div className="flex flex-col items-center gap-1.5 pointer-events-auto">
                <span className="text-xs font-bold text-slate-300">هنوز دارایی ثبت نشده</span>
                <button
                  onClick={() => onOpenAddModal('property', false)}
                  className="px-4 py-1.5 rounded-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs lg-squish"
                >
                  ثبت اولین دارایی
                </button>
              </div>
            ) : (
              <>
                <span className="text-[11px] text-slate-400 font-medium">
                  {activeCat ? CATEGORY_CONFIG[activeCat]?.label : 'ارزش کل ثروت'}
                </span>
                <div className="text-2xl font-black text-white tabular-nums mt-0.5">
                  {
                    formatCompactSixChars(
                      activeCat
                        ? currentSlots
                            .filter((x) => !x.isBackSlot)
                            .reduce((s, x) => s + x.value, 0)
                        : totalWealth
                    ).numText
                  }
                  <span className="text-xs font-bold text-slate-300 mr-1">
                    {
                      formatCompactSixChars(
                        activeCat
                          ? currentSlots
                              .filter((x) => !x.isBackSlot)
                              .reduce((s, x) => s + x.value, 0)
                          : totalWealth
                      ).unitText
                    }
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1.5">
                  <div
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                      overallGrowthPct >= 0
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-rose-500/15 text-rose-400'
                    }`}
                  >
                    {overallGrowthPct >= 0 ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    <span>
                      {overallGrowthPct >= 0 ? '+' : ''}
                      {overallGrowthPct.toFixed(1)}%
                    </span>
                  </div>
                  <span className="text-[9.5px] font-semibold text-slate-300/80 tabular-nums">
                    ۲ر: {overallTwoDayPct >= 0 ? '+' : ''}
                    {overallTwoDayPct.toFixed(1)}%
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* مودال ادغام */}
      {mergePair && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl glass-panel p-5 border border-white/15">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-white font-bold">
                <GitMerge className="w-5 h-5 text-sky-400" />
                <span>ادغام و مقایسه آمار</span>
              </div>
              <button
                onClick={() => setMergePair(null)}
                className="p-1.5 rounded-full hover:bg-white/10 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-sm text-slate-200">
              <div className="flex justify-between p-3 rounded-2xl bg-white/5">
                <span>{mergePair.first.name}</span>
                <span className="font-bold">
                  {formatCompactSixChars(mergePair.first.value).numText}{' '}
                  {formatCompactSixChars(mergePair.first.value).unitText}
                </span>
              </div>
              <div className="flex justify-between p-3 rounded-2xl bg-white/5">
                <span>{mergePair.second.name}</span>
                <span className="font-bold">
                  {formatCompactSixChars(mergePair.second.value).numText}{' '}
                  {formatCompactSixChars(mergePair.second.value).unitText}
                </span>
              </div>
              <div className="flex justify-between p-3.5 rounded-2xl bg-sky-500/15 border border-sky-400/30 text-white font-extrabold">
                <span>مجموع ترکیبی</span>
                <span>
                  {formatCompactSixChars(mergePair.first.value + mergePair.second.value).numText}{' '}
                  {formatCompactSixChars(mergePair.first.value + mergePair.second.value).unitText} (
                  {(mergePair.first.percentage + mergePair.second.percentage).toFixed(1)}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* مودال جزئیات دارایی */}
      {selectedAsset && (
        <AssetDetailModal
          isOpen={true}
          asset={selectedAsset}
          onClose={() => setSelectedAsset(null)}
          onUpdate={(updated) => {
            onUpdateAsset?.(updated);
            setSelectedAsset(updated);
          }}
          onDelete={(id) => {
            onDeleteAsset?.(id);
            setSelectedAsset(null);
          }}
        />
      )}
    </div>
  );
};

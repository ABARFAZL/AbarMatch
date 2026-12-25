import { AssetCategory, AssetOwnership } from '../types';

export interface OwnershipConfig {
  id: AssetOwnership;
  label: string;
  shortLabel: string;
  color: string;
  glowColor: string;
  bgTint: string;
  borderTint: string;
}

export const OWNERSHIP_CONFIGS: Record<AssetOwnership, OwnershipConfig> = {
  self: {
    id: 'self',
    label: 'خودم (شخصی)',
    shortLabel: 'خودم',
    color: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.7)',
    bgTint: 'rgba(56, 189, 248, 0.16)',
    borderTint: 'rgba(56, 189, 248, 0.45)',
  },
  father: {
    id: 'father',
    label: 'پدر',
    shortLabel: 'پدر',
    color: '#6366f1',
    glowColor: 'rgba(99, 102, 241, 0.7)',
    bgTint: 'rgba(99, 102, 241, 0.18)',
    borderTint: 'rgba(99, 102, 241, 0.48)',
  },
  mother: {
    id: 'mother',
    label: 'مادر',
    shortLabel: 'مادر',
    color: '#f472b6',
    glowColor: 'rgba(244, 114, 182, 0.7)',
    bgTint: 'rgba(244, 114, 182, 0.18)',
    borderTint: 'rgba(244, 114, 182, 0.48)',
  },
  spouse: {
    id: 'spouse',
    label: 'همسر',
    shortLabel: 'همسر',
    color: '#c084fc',
    glowColor: 'rgba(192, 132, 252, 0.75)',
    bgTint: 'rgba(192, 132, 252, 0.18)',
    borderTint: 'rgba(192, 132, 252, 0.48)',
  },
  family_member: {
    id: 'family_member',
    label: 'اعضای خانواده',
    shortLabel: 'خانواده',
    color: '#34d399',
    glowColor: 'rgba(52, 211, 153, 0.7)',
    bgTint: 'rgba(52, 211, 153, 0.16)',
    borderTint: 'rgba(52, 211, 153, 0.45)',
  },
  spouse_family: {
    id: 'spouse_family',
    label: 'خانواده همسر',
    shortLabel: 'خانواده همسر',
    color: '#fb923c',
    glowColor: 'rgba(251, 146, 60, 0.72)',
    bgTint: 'rgba(251, 146, 60, 0.18)',
    borderTint: 'rgba(251, 146, 60, 0.48)',
  },
  shared: {
    id: 'shared',
    label: 'مشترک / شراکتی',
    shortLabel: 'مشترک',
    color: '#fbbf24',
    glowColor: 'rgba(251, 191, 36, 0.75)',
    bgTint: 'rgba(251, 191, 36, 0.16)',
    borderTint: 'rgba(251, 191, 36, 0.45)',
  },
};

export const OWNERSHIP_LIST: OwnershipConfig[] = [
  OWNERSHIP_CONFIGS.self,
  OWNERSHIP_CONFIGS.father,
  OWNERSHIP_CONFIGS.mother,
  OWNERSHIP_CONFIGS.spouse,
  OWNERSHIP_CONFIGS.family_member,
  OWNERSHIP_CONFIGS.spouse_family,
  OWNERSHIP_CONFIGS.shared,
];

export function getOwnershipConfig(ownership?: AssetOwnership): OwnershipConfig {
  return OWNERSHIP_CONFIGS[ownership || 'self'] || OWNERSHIP_CONFIGS.self;
}

export interface OwnershipTreeNode {
  id: string;
  label: string;
  mappedOwnership: AssetOwnership;
  children?: OwnershipTreeNode[];
}

export const OWNERSHIP_TREE: OwnershipTreeNode[] = [
  {
    id: 'self',
    label: 'خودم',
    mappedOwnership: 'self',
    children: [
      { id: 'from_income', label: 'از درآمد', mappedOwnership: 'self' },
      { id: 'from_investment', label: 'از سرمایه‌گذاری', mappedOwnership: 'self' },
      { id: 'from_savings', label: 'از پس‌انداز', mappedOwnership: 'self' },
    ],
  },
  {
    id: 'inheritance',
    label: 'ارث',
    mappedOwnership: 'family_member',
    children: [
      {
        id: 'father',
        label: 'پدر',
        mappedOwnership: 'father',
        children: [
          { id: 'paternal_grandfather', label: 'پدربزرگ', mappedOwnership: 'father' },
          { id: 'paternal_grandmother', label: 'مادربزرگ', mappedOwnership: 'father' },
        ],
      },
      {
        id: 'mother',
        label: 'مادر',
        mappedOwnership: 'mother',
        children: [
          { id: 'maternal_grandfather', label: 'پدربزرگ', mappedOwnership: 'mother' },
          { id: 'maternal_grandmother', label: 'مادربزرگ', mappedOwnership: 'mother' },
        ],
      },
    ],
  },
  {
    id: 'relatives',
    label: 'اطرافیان',
    mappedOwnership: 'shared',
    children: [
      { id: 'friends', label: 'دوستان', mappedOwnership: 'shared' },
      { id: 'trust', label: 'امانت', mappedOwnership: 'shared' },
    ],
  },
];

// دسته‌بندی‌هایی که فیلد مالکیت برای آن‌ها منطقی و ضروری است
export const CATEGORIES_REQUIRING_OWNERSHIP: AssetCategory[] = [
  'property',
  'vehicle',
  'gold',
  'bank',
  'stock',
  'business',
];

export function requiresOwnership(category?: AssetCategory): boolean {
  if (!category) return true;
  return CATEGORIES_REQUIRING_OWNERSHIP.includes(category);
}

// پالت رنگی تفکیک‌شده برای اقلام در یک دسته‌بندی تا سهم‌ها کاملاً از هم متمایز شوند
export const ITEM_DISTINCT_PALETTE = [
  { color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.72)' },   // فیروزه‌ای درخشان
  { color: '#c084fc', glow: 'rgba(192, 132, 252, 0.72)' },  // بنفش نئونی
  { color: '#fbbf24', glow: 'rgba(251, 191, 36, 0.75)' },   // طلایی
  { color: '#34d399', glow: 'rgba(52, 211, 153, 0.72)' },   // زمردی
  { color: '#f472b6', glow: 'rgba(244, 114, 182, 0.72)' },  // صورتی مرجانی
  { color: '#fb923c', glow: 'rgba(251, 146, 60, 0.72)' },   // نارنجی کهربایی
  { color: '#2dd4bf', glow: 'rgba(45, 212, 191, 0.72)' },   // سبزآبی
  { color: '#818cf8', glow: 'rgba(129, 140, 248, 0.72)' },  // نیلی
  { color: '#a3e635', glow: 'rgba(163, 230, 53, 0.72)' },   // لیمویی
];

// گزینه‌های آماده وضعیت سند بر اساس نوع دارایی
export function getDocumentStatusPresets(category?: AssetCategory): string[] {
  const common = ['معتبر و شخصی', 'در رهن / وثیقه', 'شراکتی / مشاع', 'وکالتی', 'در حال انتقال', 'فاقد سند رسمی'];
  if (category === 'vehicle') {
    return ['برگ سبز و سند قطعی', 'سند دست اول', 'قولنامه‌ای / وکالتی', 'در رهن لیزینگ / بانک', 'پلاک به نام غیر', 'مفقودی / المثنی'];
  }
  if (category === 'property') {
    return ['سند تک‌برگ رسمی', 'سند منگوله‌دار / بنچاق', 'قولنامه‌ای با کد رهگیری', 'در رهن بانک', 'شراکتی / مشاع', 'اوقافی / واگذاری'];
  }
  if (category === 'gold' || category === 'currency') {
    return ['فاکتور رسمی و معتبر', 'نگهداری در صندوق امانات', 'کد ری‌گیری / شناسنامه دار', 'تحویل حضوری بدون فاکتور', 'امانت نزد خانواده'];
  }
  if (category === 'crypto') {
    return ['کیف‌پول سرد (امن)', 'کیف‌پول نرم‌افزاری شخصی', 'در صرافی ایرانی', 'در صرافی خارجی', 'قفل‌شده در استیکینگ'];
  }
  if (category === 'contract' || category === 'business') {
    return ['قرارداد رسمی معتبر', 'توافقی / پروژه‌ای', 'دارای جواز کسب و پروانه', 'در حال تمدید', 'شراکتی'];
  }
  if (category === 'receivable') {
    return ['چک صیادی ثبت‌شده', 'سفته و رسید کتبی', 'قول شفاهی / اعتماد', 'در حال پیگیری حقوقی', 'سررسید نزدیک'];
  }
  if (category === 'bank' || category === 'stock') {
    return ['حساب فعال به نام مالک', 'گواهی سپرده / کد بورسی', 'سپرده بلندمدت مسدود', 'مشترک'];
  }
  return common;
}

// تاریخ شمسی امروز با ارقام لاتین برای محاسبه
export function getCurrentPersianDate(): string {
  return new Intl.DateTimeFormat('fa-IR-u-nu-latn', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

// تاریخ و ساعت دقیق شمسی فارسی برای ثبت لاگ
export function getCurrentPersianDateTime(): string {
  const now = new Date();
  const datePart = new Intl.DateTimeFormat('fa-IR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  const timePart = new Intl.DateTimeFormat('fa-IR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);
  return `${datePart} - ${timePart}`;
}

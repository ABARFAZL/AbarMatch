import { BankAccountModel } from '../types';

export interface BankInfo {
  code: string;
  name: string;
  shortName: string;
  defaultModel: BankAccountModel;
  defaultModelLabel: string;
  shebaPrefix: string;
  colorPreset: string;
  cardImageStyle: string;
}

// دیتابیس جامع پیش‌شماره‌های ۶ رقمی کارت‌های بانکی عضو شتاب
const BANK_BINS: Record<string, BankInfo> = {
  // بلوبانک
  '621986': {
    code: 'blubank',
    name: 'بلوبانک (بانک سامان)',
    shortName: 'بلوبانک',
    defaultModel: 'short_term_deposit',
    defaultModelLabel: 'سپرده کوتاه‌مدت دیجیتال',
    shebaPrefix: 'IR72056',
    colorPreset: 'blu_neon',
    cardImageStyle: 'blu_classic',
  },
  // بانک قرض‌الحسنه رسالت
  '504172': {
    code: 'resalat',
    name: 'بانک قرض‌الحسنه رسالت',
    shortName: 'بانک رسالت',
    defaultModel: 'qarzolhasane_saving',
    defaultModelLabel: 'قرض‌الحسنه پس‌انداز',
    shebaPrefix: 'IR48070',
    colorPreset: 'resalat_teal',
    cardImageStyle: 'resalat_official',
  },
  // بانک پاسارگاد
  '502229': {
    code: 'pasargad',
    name: 'بانک پاسارگاد',
    shortName: 'بانک پاسارگاد',
    defaultModel: 'investment',
    defaultModelLabel: 'سپرده سرمایه‌گذاری و پس‌انداز',
    shebaPrefix: 'IR65057',
    colorPreset: 'pasargad_gold',
    cardImageStyle: 'pasargad_official',
  },
  // بانک ملت
  '610433': {
    code: 'mellat',
    name: 'بانک ملت',
    shortName: 'بانک ملت',
    defaultModel: 'salary',
    defaultModelLabel: 'حساب حقوق و جاری متمرکز',
    shebaPrefix: 'IR12012',
    colorPreset: 'mellat_ruby',
    cardImageStyle: 'mellat_official',
  },
  // بانک ملی ایران
  '603799': {
    code: 'melli',
    name: 'بانک ملی ایران',
    shortName: 'بانک ملی',
    defaultModel: 'qarzolhasane_saving',
    defaultModelLabel: 'ملی‌کارت قرض‌الحسنه',
    shebaPrefix: 'IR89017',
    colorPreset: 'melli_blue',
    cardImageStyle: 'melli_official',
  },
  // بانک سپه
  '589210': {
    code: 'sepah',
    name: 'بانک سپه',
    shortName: 'بانک سپه',
    defaultModel: 'salary',
    defaultModelLabel: 'حساب عابر بانک سپه',
    shebaPrefix: 'IR10015',
    colorPreset: 'sepah_blue',
    cardImageStyle: 'sepah_official',
  },
  // بانک صادرات ایران
  '603769': {
    code: 'saderat',
    name: 'بانک صادرات ایران',
    shortName: 'بانک صادرات',
    defaultModel: 'short_term_deposit',
    defaultModelLabel: 'سپهر کارت متمرکز',
    shebaPrefix: 'IR20019',
    colorPreset: 'saderat_maroon',
    cardImageStyle: 'saderat_official',
  },
  // بانک تجارت
  '627353': {
    code: 'tejarat',
    name: 'بانک تجارت',
    shortName: 'بانک تجارت',
    defaultModel: 'business',
    defaultModelLabel: 'تجارت کارت جاری و بازرگانی',
    shebaPrefix: 'IR30018',
    colorPreset: 'tejarat_blue',
    cardImageStyle: 'tejarat_official',
  },
  // بانک قرض‌الحسنه مهر ایران
  '606373': {
    code: 'mehr',
    name: 'بانک قرض‌الحسنه مهر ایران',
    shortName: 'مهر ایران',
    defaultModel: 'qarzolhasane_saving',
    defaultModelLabel: 'قرض‌الحسنه پس‌انداز مهر',
    shebaPrefix: 'IR60060',
    colorPreset: 'mehr_green',
    cardImageStyle: 'mehr_official',
  },
  // بانک سامان
  '6219860': { // پشتیبان
    code: 'saman',
    name: 'بانک سامان',
    shortName: 'بانک سامان',
    defaultModel: 'short_term_deposit',
    defaultModelLabel: 'سامان کارت متمرکز',
    shebaPrefix: 'IR72056',
    colorPreset: 'saman_cyan',
    cardImageStyle: 'saman_official',
  },
  // بانک پارسیان
  '622106': {
    code: 'parsian',
    name: 'بانک پارسیان',
    shortName: 'بانک پارسیان',
    defaultModel: 'short_term_deposit',
    defaultModelLabel: 'پارسیان کارت متمرکز',
    shebaPrefix: 'IR40054',
    colorPreset: 'parsian_red',
    cardImageStyle: 'parsian_official',
  },
  // بانک اقتصاد نوین
  '627412': {
    code: 'en',
    name: 'بانک اقتصاد نوین',
    shortName: 'اقتصاد نوین',
    defaultModel: 'business',
    defaultModelLabel: 'نوین کارت بازرگانی',
    shebaPrefix: 'IR50055',
    colorPreset: 'en_purple',
    cardImageStyle: 'en_official',
  },
  // بانک آینده
  '636214': {
    code: 'ayandeh',
    name: 'بانک آینده',
    shortName: 'بانک آینده',
    defaultModel: 'investment',
    defaultModelLabel: 'آینده کارت سرمایه‌گذاری',
    shebaPrefix: 'IR90062',
    colorPreset: 'ayandeh_brown',
    cardImageStyle: 'ayandeh_official',
  },
  // بانک مسکن
  '628023': {
    code: 'maskan',
    name: 'بانک مسکن',
    shortName: 'بانک مسکن',
    defaultModel: 'short_term_deposit',
    defaultModelLabel: 'مسکن کارت تسهیلات',
    shebaPrefix: 'IR70014',
    colorPreset: 'maskan_orange',
    cardImageStyle: 'maskan_official',
  },
  // بانک رفاه کارگران
  '589463': {
    code: 'refah',
    name: 'بانک رفاه کارگران',
    shortName: 'بانک رفاه',
    defaultModel: 'salary',
    defaultModelLabel: 'رفاه کارت مستمری و حقوق',
    shebaPrefix: 'IR13013',
    colorPreset: 'refah_blue',
    cardImageStyle: 'refah_official',
  },
  // پست بانک ایران
  '627760': {
    code: 'post',
    name: 'پست بانک ایران',
    shortName: 'پست بانک',
    defaultModel: 'qarzolhasane_saving',
    defaultModelLabel: 'پست کارت قرض‌الحسنه',
    shebaPrefix: 'IR21021',
    colorPreset: 'post_green',
    cardImageStyle: 'post_official',
  },
  // بانک دی
  '502938': {
    code: 'dey',
    name: 'بانک دی',
    shortName: 'بانک دی',
    defaultModel: 'short_term_deposit',
    defaultModelLabel: 'دی کارت اعتباری',
    shebaPrefix: 'IR80066',
    colorPreset: 'dey_blue',
    cardImageStyle: 'dey_official',
  },
};

// لیست مدل‌های متنوع حساب بانکی
export const ACCOUNT_MODELS = [
  { value: 'qarzolhasane_saving', label: 'قرض‌الحسنه پس‌انداز', desc: 'بدون سود، ویژه امور خیر، قرعه‌کشی و پس‌انداز' },
  { value: 'qarzolhasane_current', label: 'قرض‌الحسنه جاری (دسته‌چک)', desc: 'ویژه چک‌های صیادی و گردش حساب فعال' },
  { value: 'short_term_deposit', label: 'سپرده کوتاه‌مدت عادی', desc: 'ویژه مخارج روزمره، کارت‌به‌کارت و خرید' },
  { value: 'salary', label: 'حساب حقوق و دستمزد', desc: 'مخصوص واریز مستمری، حقوق ماهانه و پاداش' },
  { value: 'investment', label: 'سپرده سرمایه‌گذاری و طلا', desc: 'صندوق‌های درآمد ثابت، خرید طلا و سهام' },
  { value: 'business', label: 'حساب تجاری و بازرگانی', desc: 'ویژه دستگاه پوز، درگاه پرداخت و تنخواه شرکت' },
  { value: 'other', label: 'سایر حساب‌های بانکی', desc: 'حساب‌های متفرقه یا طرح‌های ویژه بانکی' },
] as const;

/**
 * تشخیص خودکار اطلاعات بانک بر اساس اعداد اولیه شماره کارت (BIN)
 */
export function detectBankFromCardNumber(cardNumber: string): BankInfo {
  const clean = cardNumber.replace(/\D/g, '');
  if (clean.length >= 6) {
    const bin6 = clean.substring(0, 6);
    if (BANK_BINS[bin6]) {
      return BANK_BINS[bin6];
    }
  }

  // بررسی پیش‌شماره‌های ۴ رقمی اگر ۶ رقمی نبود
  if (clean.length >= 4) {
    const bin4 = clean.substring(0, 4);
    if (bin4 === '6219') {
      return BANK_BINS['621986'];
    }
  }

  // در صورتی که بانک هنوز شناخته نشده
  return {
    code: 'other',
    name: 'بانک عضو شبکه شتاب',
    shortName: 'بانک شتاب',
    defaultModel: 'short_term_deposit',
    defaultModelLabel: 'سپرده عادی شتاب',
    shebaPrefix: 'IR00000',
    colorPreset: 'custom_purple',
    cardImageStyle: 'shetab_official',
  };
}
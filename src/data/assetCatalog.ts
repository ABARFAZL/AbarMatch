import { AssetCategory, CoinType, IncomeSourceType, PreciousMetalSubType } from '../types';

// کاتالوگ جامع دارایی‌ها، منابع درآمد و اموال قابل ثبت توسط هر انسان در زندگی واقعی

export interface CategoryCatalogItem {
  id: AssetCategory;
  label: string;
  shortLabel: string;
  description: string;
  examples: string[];
  subTypes: string[];
}

export const ASSET_CATEGORIES_CATALOG: CategoryCatalogItem[] = [
  {
    id: 'property',
    label: 'املاک و مسکن',
    shortLabel: 'املاک',
    description: 'خانه، زمین، باغ، مغازه و ودیعه رهن',
    examples: ['آپارتمان مسکونی', 'زمین', 'مغازه تجاری', 'ویلا و باغ', 'پول پیش (ودیعه رهن)'],
    subTypes: ['آپارتمان مسکونی', 'خانه ویلایی', 'زمین مسکونی/تجاری', 'باغ و زمین کشاورزی', 'مغازه / دفتر کار', 'ودیعه رهن خانه', 'پیش‌خرید / سهم مشاع'],
  },
  {
    id: 'gold',
    label: 'طلا، سکه، نقره و جواهر',
    shortLabel: 'طلا و فلزات',
    description: 'طلای آب‌شده، سکه‌ها، نقره، فلزات و جواهرات',
    examples: ['سکه امامی', 'طلای آب‌شده', 'نقره ۹۹۹', 'انگشتر جواهر', 'پلاتین'],
    subTypes: ['طلای آب‌شده / شمش', 'طلای زینتی', 'انواع سکه', 'نقره', 'سایر فلزات گرانبها', 'جواهرات و سنگ قیمتی'],
  },
  {
    id: 'vehicle',
    label: 'خودرو و وسایل نقلیه',
    shortLabel: 'خودرو / موتور',
    description: 'انواع خودرو، موتور، دوچرخه و ماشین کار',
    examples: ['خودرو سواری', 'موتورسیکلت', 'وانت/کار', 'دوچرخه و اسکوتر برقی'],
    subTypes: ['خودرو سواری / شاسی', 'موتورسیکلت', 'وانت / خودرو کار', 'دوچرخه / اسکوتر برقی', 'ماشین‌آلات سنگین'],
  },
  {
    id: 'bank',
    label: 'حساب بانکی و نقدینگی',
    shortLabel: 'بانک و نقد',
    description: 'حساب جاری، سپرده سودده، پول نقد و قرض‌الحسنه',
    examples: ['سپرده کوتاه‌مدت', 'سپرده بلندمدت', 'حساب قرض‌الحسنه', 'پول نقد خانگی'],
    subTypes: ['حساب جاری و کارت بانکی', 'سپرده کوتاه‌مدت', 'سپرده بلندمدت سودده', 'حساب قرض‌الحسنه (امتیاز وام)', 'پول نقد در دسترس'],
  },
  {
    id: 'crypto',
    label: 'رمزارز و دارایی دیجیتال',
    shortLabel: 'رمزارز',
    description: 'بیت‌کوین، تتر، تون، سولانا، استیکینگ و والت‌ها',
    examples: ['بیت‌کوین (BTC)', 'تتر (USDT)', 'تون‌کوین (TON)', 'اتریوم (ETH)'],
    subTypes: ['نگهداری بلندمدت (هولد)', 'استیبل‌کوین (تتر / USDC)', 'استیکینگ سودده', 'ایردراپ و توکن‌های تلگرامی', 'دارایی در صرافی'],
  },
  {
    id: 'contract',
    label: 'کسب‌وکار و درآمد',
    shortLabel: 'کسب‌وکار',
    description: 'حقوق، کسب‌وکارهای متعدد، اجاره و واریز ثابت ماهانه',
    examples: ['حقوق ثابت', 'درآمد مغازه', 'پیج / فروش آنلاین', 'پروژه و مشاوره', 'اجاره ملک'],
    subTypes: ['حقوق ثابت کارمندی', 'کسب‌وکار و مغازه', 'کسب‌وکار آنلاین / پیج', 'پروژه و فریلنسری', 'اجاره دریافتی ماهانه', 'سود سپرده و صندوق', 'مستمری و بازنشستگی'],
  },
  {
    id: 'business',
    label: 'کسب‌وکار، تجهیزات و ابزار کار',
    shortLabel: 'کسب‌وکار و ابزار',
    description: 'موجودی کالا، ابزار تخصصی، سهام شرکت و امتیاز شغلی',
    examples: ['موجودی کالای مغازه', 'لپ‌تاپ و سیستم کار', 'تجهیزات پزشکی/فنی', 'سهام شراکتی کار'],
    subTypes: ['لپ‌تاپ، کامپیوتر و سرور', 'موجودی کالای فروشگاه', 'ابزارآلات و ماشین‌آلات کار', 'تجهیزات استودیو و دوربین', 'سرمایه در شراکت کاری', 'امتیاز، جواز و برند'],
  },
  {
    id: 'stock',
    label: 'بورس، صندوق و سهام',
    shortLabel: 'بورس و صندوق',
    description: 'سهام بورس، صندوق طلا، درآمد ثابت و سهام عدالت',
    examples: ['صندوق درآمد ثابت', 'صندوق طلا', 'سهام بورس', 'سهام عدالت', 'اوراق'],
    subTypes: ['صندوق درآمد ثابت', 'صندوق سرمایه‌گذاری طلا', 'سهام شرکت‌های بورسی', 'سهام عدالت', 'اوراق مشارکت و دولتی'],
  },
  {
    id: 'currency',
    label: 'ارز خارجی و حساب ارزی',
    shortLabel: 'ارز خارجی',
    description: 'دلار، یورو، درهم، پوند، لیر و موجودی حساب ارزی',
    examples: ['دلار نقدی', 'یورو', 'درهم امارات', 'لیر ترکیه', 'حساب ارزی / پی‌پال'],
    subTypes: ['دلار آمریکا (USD)', 'یورو (EUR)', 'درهم امارات (AED)', 'پوند انگلیس (GBP)', 'لیر ترکیه (TRY)', 'سایر ارزها'],
  },
  {
    id: 'receivable',
    label: 'طلب از دیگران و چک دریافتی',
    shortLabel: 'طلب و چک',
    description: 'قرض به آشنایان، چک صیادی، سفته و مطالبات کاری',
    examples: ['چک صیادی دریافتی', 'قرض داده‌شده', 'طلب بابت کار', 'ودیعه ضمانت'],
    subTypes: ['چک دریافتی صیادی', 'قرض داده‌شده به اشخاص', 'طلب بابت فروش یا پروژه', 'سفته دریافتی', 'ودیعه و سپرده ضمانت'],
  },
  {
    id: 'entertainment',
    label: 'تفریحات و سرگرمی',
    shortLabel: 'تفریحات',
    description: 'کنسول بازی، سفر، اشتراک‌ها، تجهیزات تفریحی و سرگرمی',
    examples: ['پلی‌استیشن / ایکس‌باکس', 'تجهیزات کمپینگ', 'اشتراک و کلاب', 'تجهیزات ورزشی و تفریحی'],
    subTypes: ['کنسول و تجهیزات گیمینگ', 'تجهیزات سفر و کمپینگ', 'وسایل ورزشی و تفریحی', 'دوربین و سرگرمی دیجیتال', 'کلکسیون و سرگرمی'],
  },
  {
    id: 'other',
    label: 'لوازم شخصی، دیجیتال و کلکسیون',
    shortLabel: 'لوازم باارزش',
    description: 'موبایل، ساعت، فرش دستباف، لوازم خانگی، ساز و کلکسیون',
    examples: ['گوشی موبایل و آیپد', 'ساعت مچی لوکس', 'فرش دستباف', 'لوازم خانگی باارزش', 'ساز موسیقی'],
    subTypes: ['موبایل، تبلت و گجت', 'ساعت مچی و اکسسوری', 'فرش دستباف و آثار هنری', 'لوازم خانگی و صوتی/تصویری', 'ساز موسیقی / دوچرخه / تجهیزات ورزشی', 'دام، کشاورزی و محصولات'],
  },
];

// انواع زیرمجموعه طلا، نقره، فلزات و جواهرات با قیمت مرجع
export const PRECIOUS_SUBTYPE_OPTIONS: {
  id: PreciousMetalSubType;
  label: string;
  shortDesc: string;
}[] = [
  { id: 'melted_gold', label: 'طلای آب‌شده / شمش', shortDesc: 'بدون اجرت با کد ری‌گیری' },
  { id: 'ornamental_gold', label: 'طلای زینتی', shortDesc: 'گردنبند، النگو، انگشتر، دستبند' },
  { id: 'coin', label: 'انواع سکه‌ها', shortDesc: 'امامی، قدیم، نیم، ربع، گرمی، پارسیان' },
  { id: 'silver', label: 'نقره', shortDesc: 'شمش، ساچمه، زینتی و ظروف نقره' },
  { id: 'other_metal', label: 'سایر فلزات', shortDesc: 'پلاتین، پالادیوم، مس سرمایه‌ای' },
  { id: 'jewelry', label: 'جواهرات و سنگ', shortDesc: 'الماس، برلیان، زمرد، یاقوت، فیروزه، عقیق' },
];

export const COIN_OPTIONS: {
  id: CoinType;
  label: string;
  approxPriceToman: number;
}[] = [
  { id: 'emami', label: 'سکه تمام بهار آزادی (امامی)', approxPriceToman: 56500000 },
  { id: 'bahar_old', label: 'سکه تمام طرح قدیم', approxPriceToman: 52500000 },
  { id: 'half_coin', label: 'نیم سکه بهار آزادی', approxPriceToman: 30500000 },
  { id: 'quarter_coin', label: 'ربع سکه بهار آزادی', approxPriceToman: 18500000 },
  { id: 'gram_coin', label: 'سکه یک گرمی بانک مرکزی', approxPriceToman: 9200000 },
  { id: 'parsian', label: 'سکه پارسیان (بر حسب سوت)', approxPriceToman: 5800000 }, // مبنای هر ۱ گرم (۱۰۰۰ سوت)
];

export const OTHER_METALS_OPTIONS = [
  { id: 'پلاتین', label: 'پلاتین (هر گرم)', approxGramToman: 2950000 },
  { id: 'پالادیوم', label: 'پالادیوم (هر گرم)', approxGramToman: 3100000 },
  { id: 'مس سرمایه‌ای', label: 'شمش مس (هر کیلو)', approxGramToman: 980 }, // حدود ۹۸۰ هزار ت به ازای هر کیلو -> ۹۸۰ ت هر گرم
  { id: 'رودیوم', label: 'رودیوم / فلز خاص', approxGramToman: 13500000 },
];

export const GEMSTONE_OPTIONS = [
  'الماس / برلیان',
  'زمرد',
  'یاقوت سرخ / کبود',
  'فیروزه نیشابور',
  'عقیق یمن / شجر',
  'مروارید طبیعی',
  'زبرجد / توپاز',
];

// رمزارزهای محبوب با نرخ دلاری مرجع
export const CRYPTO_COIN_OPTIONS: {
  symbol: string;
  name: string;
  approxUsdPrice: number;
  defaultNetwork: string;
}[] = [
  { symbol: 'USDT', name: 'تتر (دلار دیجیتال)', approxUsdPrice: 1, defaultNetwork: 'TRC20' },
  { symbol: 'BTC', name: 'بیت‌کوین', approxUsdPrice: 96500, defaultNetwork: 'Bitcoin' },
  { symbol: 'ETH', name: 'اتریوم', approxUsdPrice: 3650, defaultNetwork: 'ERC20' },
  { symbol: 'TON', name: 'تون‌کوین (تلگرام)', approxUsdPrice: 6.4, defaultNetwork: 'TON' },
  { symbol: 'SOL', name: 'سولانا', approxUsdPrice: 235, defaultNetwork: 'Solana' },
  { symbol: 'BNB', name: 'بایننس کوین', approxUsdPrice: 650, defaultNetwork: 'BEP20' },
  { symbol: 'TRX', name: 'ترون', approxUsdPrice: 0.24, defaultNetwork: 'TRC20' },
  { symbol: 'DOGE', name: 'دوج‌کوین', approxUsdPrice: 0.41, defaultNetwork: 'Dogecoin' },
  { symbol: 'NOT', name: 'نات‌کوین / ایردراپ', approxUsdPrice: 0.0085, defaultNetwork: 'TON' },
  { symbol: 'CUSTOM', name: 'رمزارز دلخواه دیگر', approxUsdPrice: 1, defaultNetwork: 'ERC20' },
];

export const CRYPTO_NETWORKS = ['TRC20', 'TON', 'ERC20', 'BEP20', 'Bitcoin', 'Solana', 'Arbitrum', 'Polygon'];

export const CRYPTO_WALLET_TYPES: {
  id: 'hardware' | 'software' | 'iranian_exchange' | 'foreign_exchange';
  label: string;
  examples: string;
}[] = [
  { id: 'hardware', label: 'کیف‌پول سخت‌افزاری', examples: 'لجر، ترزور، سیف‌پال' },
  { id: 'software', label: 'کیف‌پول نرم‌افزاری', examples: 'تراست‌والت، تون‌کیپر، متامسک' },
  { id: 'iranian_exchange', label: 'صرافی ایرانی', examples: 'نوبیتکس، والکس، رمزینکس، بیت‌پین' },
  { id: 'foreign_exchange', label: 'صرافی خارجی', examples: 'بایننس، بای‌بیت، اوکی‌ایکس، کوکوین' },
];

// انواع شغل، کسب‌وکار و درآمد ماهانه
export const INCOME_SOURCE_OPTIONS: {
  id: IncomeSourceType;
  label: string;
  placeholder: string;
}[] = [
  { id: 'salary', label: 'حقوق ثابت / کارمندی', placeholder: 'مثلاً: حقوق شرکت فناوری / معلمی' },
  { id: 'shop_business', label: 'مغازه / کسب‌وکار حضوری', placeholder: 'مثلاً: درآمد فروشگاه لوازم خانگی' },
  { id: 'online_business', label: 'کسب‌وکار آنلاین / پیج / سایت', placeholder: 'مثلاً: فروش اینستاگرام / فروشگاه اینترنتی' },
  { id: 'freelance', label: 'پروژه، فریلنسری و مشاوره', placeholder: 'مثلاً: طراحی و مشاوره پروژه‌ای' },
  { id: 'rental', label: 'اجاره ملک / مغازه / خودرو', placeholder: 'مثلاً: اجاره ماهانه واحد تجاری' },
  { id: 'dividend', label: 'سود سپرده / صندوق / سهام', placeholder: 'مثلاً: سود ماهانه صندوق درآمد ثابت' },
  { id: 'pension', label: 'مستمری / حق‌التدریس', placeholder: 'مثلاً: مستمری ماهانه یا تدریس' },
  { id: 'other_income', label: 'سایر ورودی‌های ماهانه', placeholder: 'مثلاً: پورسانت یا درآمد جانبی' },
];

// ارزهای خارجی با نرخ تقریبی روز به تومان
export const FOREIGN_CURRENCY_OPTIONS: {
  code: string;
  label: string;
  approxToman: number;
}[] = [
  { code: 'USD', label: 'دلار آمریکا ($)', approxToman: 88500 },
  { code: 'EUR', label: 'یورو اروپا (€)', approxToman: 94000 },
  { code: 'AED', label: 'درهم امارات', approxToman: 24100 },
  { code: 'GBP', label: 'پوند انگلیس (£)', approxToman: 112000 },
  { code: 'TRY', label: 'لیر ترکیه', approxToman: 2550 },
  { code: 'CAD', label: 'دلار کانادا', approxToman: 63000 },
];

export type VehicleKind = 'car' | 'motorcycle' | 'bicycle' | 'other_vehicle';

export interface VehicleProductOption {
  id: string;
  name: string;
  categoryGroup: string; // مثلاً سدان، کراس‌اوور، اسکوتر، جاده
  company: string; // شرکت عرضه‌کننده یا نمایندگی اصلی
  approxToman: number;
}

export interface VehicleBrandOption {
  id: string;
  name: string;
  company: string;
  products: VehicleProductOption[];
}

export interface VehicleCountryOption {
  id: string;
  label: string;
  brands: VehicleBrandOption[];
}

export const OTHER_VEHICLE_TYPES = [
  'اسکوتر برقی',
  'موتور چهارچرخ (ATV)',
  'جت‌اسکی و قایق تفریحی',
  'تراکتور و ماشین‌آلات کشاورزی',
  'کامیونت و نیسان / وانت سنگین',
  'کمپر و کاروان مسافرتی',
];

export const VEHICLE_HIERARCHY_CATALOG: Record<VehicleKind, VehicleCountryOption[]> = {
  car: [
    {
      id: 'iran',
      label: 'ایرانی',
      brands: [
        {
          id: 'ikco',
          name: 'ایران خودرو',
          company: 'گروه صنعتی ایران‌خودرو',
          products: [
            { id: 'ik-207', name: 'پژو 207i اتوماتیک', categoryGroup: 'هاچ‌بک', company: 'ایران‌خودرو', approxToman: 1080000000 },
            { id: 'ik-206', name: 'پژو 206 تیپ 2 / 5', categoryGroup: 'هاچ‌بک', company: 'ایران‌خودرو', approxToman: 620000000 },
            { id: 'ik-dena', name: 'دنا پلاس توربو اتوماتیک', categoryGroup: 'سدان', company: 'ایران‌خودرو', approxToman: 1120000000 },
            { id: 'ik-tara', name: 'تارا اتوماتیک V4', categoryGroup: 'سدان', company: 'ایران‌خودرو', approxToman: 1150000000 },
            { id: 'ik-pars', name: 'پژو پارس سال XU7P', categoryGroup: 'سدان', company: 'ایران‌خودرو', approxToman: 740000000 },
            { id: 'ik-haima', name: 'هایما S7 پلاس توربو', categoryGroup: 'شاسی‌بلند', company: 'ایران‌خودرو', approxToman: 1850000000 },
          ],
        },
        {
          id: 'saipa',
          name: 'سایپا',
          company: 'گروه خودروسازی سایپا',
          products: [
            { id: 'sp-shahin', name: 'شاهین G / اتوماتیک', categoryGroup: 'سدان', company: 'سایپا', approxToman: 820000000 },
            { id: 'sp-quick', name: 'کوییک R / GX', categoryGroup: 'هاچ‌بک', company: 'سایپا', approxToman: 480000000 },
            { id: 'sp-saina', name: 'ساینا S دنده‌ای', categoryGroup: 'سدان', company: 'سایپا', approxToman: 485000000 },
          ],
        },
      ],
    },
    {
      id: 'china',
      label: 'چینی (مونتاژ و وارداتی)',
      brands: [
        {
          id: 'mvm_fownix',
          name: 'فونیکس و ام‌وی‌ام',
          company: 'مدیران خودرو',
          products: [
            { id: 'fx-fx', name: 'فونیکس FX پرمیوم', categoryGroup: 'کراس‌اوور', company: 'مدیران خودرو', approxToman: 2250000000 },
            { id: 'fx-t8', name: 'تیگو 8 پرو مکس', categoryGroup: 'شاسی‌بلند', company: 'مدیران خودرو', approxToman: 3100000000 },
            { id: 'mvm-x55', name: 'ام‌وی‌ام X55 پرو', categoryGroup: 'کراس‌اوور', company: 'مدیران خودرو', approxToman: 1650000000 },
          ],
        },
        {
          id: 'bahman',
          name: 'فیدلیتی و دیگنیتی',
          company: 'بهمن موتور',
          products: [
            { id: 'bm-fid', name: 'فیدلیتی پرایم / پرستیژ', categoryGroup: 'شاسی‌بلند', company: 'بهمن موتور', approxToman: 2200000000 },
            { id: 'bm-dig', name: 'دیگنیتی پرستیژ', categoryGroup: 'کراس‌اوور کوپه', company: 'بهمن موتور', approxToman: 2450000000 },
          ],
        },
        {
          id: 'kmc',
          name: 'کی‌ام‌سی (KMC)',
          company: 'کرمان موتور',
          products: [
            { id: 'kmc-j7', name: 'کی‌ام‌سی J7', categoryGroup: 'سدان', company: 'کرمان موتور', approxToman: 1850000000 },
            { id: 'kmc-t8', name: 'کی‌ام‌سی T8 / T9', categoryGroup: 'پیکاپ / دوکابین', company: 'کرمان موتور', approxToman: 2100000000 },
          ],
        },
      ],
    },
    {
      id: 'korea',
      label: 'کره‌ای',
      brands: [
        {
          id: 'hyundai',
          name: 'هیوندای',
          company: 'کرمان موتور / آسان موتور',
          products: [
            { id: 'hy-santafe', name: 'سانتافه ix45', categoryGroup: 'شاسی‌بلند', company: 'آسان موتور', approxToman: 3600000000 },
            { id: 'hy-tucson', name: 'توسان ix35', categoryGroup: 'کراس‌اوور', company: 'آسان موتور', approxToman: 3100000000 },
            { id: 'hy-elantra', name: 'النترا', categoryGroup: 'سدان', company: 'کرمان موتور', approxToman: 2400000000 },
          ],
        },
        {
          id: 'kia',
          name: 'کیا',
          company: 'اطلس خودرو / کوشا خودرو',
          products: [
            { id: 'kia-optima', name: 'اپتیما JF', categoryGroup: 'سدان', company: 'اطلس خودرو', approxToman: 3400000000 },
            { id: 'kia-sportage', name: 'اسپورتیج', categoryGroup: 'شاسی‌بلند', company: 'اطلس خودرو', approxToman: 3500000000 },
          ],
        },
      ],
    },
    {
      id: 'japan',
      label: 'ژاپنی',
      brands: [
        {
          id: 'toyota',
          name: 'تویوتا',
          company: 'ایرتویا / وارداتی',
          products: [
            { id: 'ty-corolla', name: 'تویوتا کرولا', categoryGroup: 'سدان', company: 'ایرتویا', approxToman: 3200000000 },
            { id: 'ty-rav4', name: 'تویوتا راوفور', categoryGroup: 'شاسی‌بلند', company: 'ایرتویا', approxToman: 4800000000 },
          ],
        },
        {
          id: 'mazda',
          name: 'مزدا',
          company: 'بهمن موتور',
          products: [
            { id: 'mz-3', name: 'مزدا 3 نیو', categoryGroup: 'سدان', company: 'بهمن موتور', approxToman: 2100000000 },
          ],
        },
      ],
    },
    {
      id: 'germany',
      label: 'آلمانی',
      brands: [
        {
          id: 'bmw',
          name: 'بی‌ام‌و (BMW)',
          company: 'پرشیا خودرو',
          products: [
            { id: 'bmw-528', name: 'سری 5 (528i)', categoryGroup: 'سدان لوکس', company: 'پرشیا خودرو', approxToman: 6500000000 },
            { id: 'bmw-x3', name: 'BMW X3', categoryGroup: 'شاسی‌بلند لوکس', company: 'پرشیا خودرو', approxToman: 5800000000 },
          ],
        },
        {
          id: 'benz',
          name: 'مرسدس بنز',
          company: 'ستاره ایران',
          products: [
            { id: 'bz-c200', name: 'بنز C200', categoryGroup: 'سدان لوکس', company: 'ستاره ایران', approxToman: 6200000000 },
          ],
        },
      ],
    },
  ],
  motorcycle: [
    {
      id: 'iran_m',
      label: 'ایرانی و مونتاژ',
      brands: [
        {
          id: 'kavir',
          name: 'کویر موتور',
          company: 'کویر موتور',
          products: [
            { id: 'kv-click', name: 'طرح کلیک S2 150', categoryGroup: 'اسکوتر', company: 'کویر موتور', approxToman: 145000000 },
            { id: 'kv-adv', name: 'ADV 160 کویر', categoryGroup: 'اسکوتر ادونچر', company: 'کویر موتور', approxToman: 240000000 },
          ],
        },
        {
          id: 'niroo',
          name: 'نیرو موتور',
          company: 'نیرو موتور شیراز',
          products: [
            { id: 'nr-nvx', name: 'طرح آیروکس NVX 155', categoryGroup: 'اسکوتر', company: 'نیرو موتور', approxToman: 175000000 },
          ],
        },
      ],
    },
    {
      id: 'japan_m',
      label: 'ژاپنی',
      brands: [
        {
          id: 'honda',
          name: 'هوندا',
          company: 'هوندا / وارداتی',
          products: [
            { id: 'hd-cg', name: 'هوندا CG 125', categoryGroup: 'شهری', company: 'تکتاز / هوندا', approxToman: 85000000 },
            { id: 'hd-pcx', name: 'هوندا PCX 160', categoryGroup: 'اسکوتر', company: 'وارداتی', approxToman: 420000000 },
          ],
        },
        {
          id: 'yamaha',
          name: 'یاماها',
          company: 'کویر موتور / وارداتی',
          products: [
            { id: 'ym-r3', name: 'یاماها R3 300cc', categoryGroup: 'ریس / سنگین', company: 'وارداتی', approxToman: 720000000 },
            { id: 'ym-nmax', name: 'یاماها NMAX 155', categoryGroup: 'اسکوتر', company: 'وارداتی', approxToman: 450000000 },
          ],
        },
      ],
    },
    {
      id: 'italy_m',
      label: 'ایتالیایی',
      brands: [
        {
          id: 'vespa',
          name: 'وسپا (Vespa)',
          company: 'کویر موتور',
          products: [
            { id: 'vs-prim', name: 'وسپا پریماورا 150', categoryGroup: 'اسکوتر کلاسیک', company: 'کویر موتور', approxToman: 750000000 },
          ],
        },
        {
          id: 'benelli',
          name: 'بنلی (Benelli)',
          company: 'نیکران موتور پاسارگاد',
          products: [
            { id: 'bn-250', name: 'بنلی TNT 250', categoryGroup: 'استریت', company: 'نیکران موتور', approxToman: 380000000 },
          ],
        },
      ],
    },
    {
      id: 'india_m',
      label: 'هندی',
      brands: [
        {
          id: 'bajaj',
          name: 'باجاج (پالس)',
          company: 'فارس موتور / کویر',
          products: [
            { id: 'bj-ns200', name: 'پالس NS 200', categoryGroup: 'استریت', company: 'فارس موتور', approxToman: 270000000 },
          ],
        },
      ],
    },
  ],
  bicycle: [
    {
      id: 'taiwan_b',
      label: 'تایوانی و بین‌المللی',
      brands: [
        {
          id: 'giant',
          name: 'جاینت (Giant)',
          company: 'نمایندگی جاینت ایران',
          products: [
            { id: 'gt-talon', name: 'جاینت Talon 29', categoryGroup: 'کوهستان', company: 'جاینت', approxToman: 45000000 },
          ],
        },
        {
          id: 'merida',
          name: 'مریدا (Merida)',
          company: 'نمایندگی مریدا',
          products: [
            { id: 'mr-big9', name: 'مریدا Big Nine', categoryGroup: 'کوهستان', company: 'مریدا', approxToman: 42000000 },
          ],
        },
      ],
    },
    {
      id: 'iran_b',
      label: 'ایرانی',
      brands: [
        {
          id: 'viva',
          name: 'ویوا (Viva)',
          company: 'ویوا',
          products: [
            { id: 'vv-26', name: 'ویوا سایز 26 آلومینیوم', categoryGroup: 'شهری / کوهستان', company: 'ویوا', approxToman: 18000000 },
          ],
        },
      ],
    },
  ],
  other_vehicle: [
    {
      id: 'general_ov',
      label: 'انواع وسایل نقلیه دیگر',
      brands: [
        {
          id: 'electric_ov',
          name: 'برقی و تفریحی',
          company: 'عرضه‌کنندگان تخصصی',
          products: OTHER_VEHICLE_TYPES.map((t, idx) => ({
            id: `ov-${idx}`,
            name: t,
            categoryGroup: 'سایر وسایل نقلیه',
            company: 'بازار آزاد',
            approxToman: 120000000,
          })),
        },
      ],
    },
  ],
};

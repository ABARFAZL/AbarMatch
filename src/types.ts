// انواع داده‌های سامانه مدیریت ثروت و دارایی ابرپول (AbarPool)

export type AssetCategory = 
  | 'vehicle'       // وسایل نقلیه (خودرو، موتور و...)
  | 'property'      // املاک، مسکن و زمین
  | 'gold'          // طلا، سکه و جواهرات
  | 'bank'          // سپرده و نقدینگی
  | 'crypto'        // رمزارز و دارایی دیجیتال
  | 'stock'         // بورس و صندوق‌های سرمایه‌گذاری
  | 'currency'      // ارز خارجی (دلار، یورو، درهم)
  | 'business'      // تجهیزات مغازه و کسب‌وکار
  | 'contract'      // قرارداد و حقوق ثابت
  | 'receivable'    // طلب از دیگران
  | 'expenses'      // هزینه‌ها و مخارج
  | 'entertainment' // تفریحات و سرگرمی
  | 'other';

export type VehicleType = 
  | 'car_sedan'     // سواری
  | 'car_suv'       // شاسی بلند / کراس‌اوور
  | 'car_hatchback' // هاچ‌بک
  | 'car_commercial'// وانت / باربری
  | 'motor_scooter' // موتور اسکوتر
  | 'motor_street'  // موتور شهری / استریت
  | 'motor_trail'   // موتور تریل
  | 'motor_heavy';  // موتور سنگین

export type AssetOwnership =
  | 'self'          // خودم
  | 'father'        // پدر
  | 'mother'        // مادر
  | 'spouse'        // همسر
  | 'family_member' // سایر اعضای خانواده
  | 'spouse_family' // خانواده همسر
  | 'shared';       // مشترک / شراکتی

export interface DocumentStatusLog {
  id: string;
  previousStatus?: string;
  newStatus: string;
  changedAt: string; // تاریخ و ساعت شمسی ثبت تغییر
  note?: string;
}

export interface IncomeConfirmationLog {
  id: string;
  yearMonth: string; // فرمت 1405/09
  amount: number; // به ریال
  confirmedAt: string;
  targetAssetName: string;
  status: 'confirmed' | 'skipped';
}

export type PreciousMetalSubType =
  | 'melted_gold'   // طلای آب‌شده / شمش
  | 'ornamental_gold' // طلای زینتی
  | 'coin'          // انواع سکه
  | 'silver'        // نقره (شمش، ساچمه، زینتی)
  | 'other_metal'   // سایر فلزات گرانبها (پلاتین، پالادیوم...)
  | 'jewelry';      // جواهرات و سنگ‌های قیمتی

export type CoinType =
  | 'emami'         // سکه تمام امامی
  | 'bahar_old'     // سکه تمام طرح قدیم
  | 'half_coin'     // نیم سکه
  | 'quarter_coin'  // ربع سکه
  | 'gram_coin'     // سکه یک گرمی
  | 'parsian';      // سکه پارسیان

export type IncomeSourceType =
  | 'salary'          // حقوق ثابت / کارمندی
  | 'shop_business'   // مغازه / فروشگاه / کسب‌وکار حضوری
  | 'online_business' // کسب‌وکار آنلاین / پیج / سایت
  | 'freelance'       // پروژه / فریلنسری / مشاوره
  | 'rental'          // اجاره ملک / خودرو / تجهیزات
  | 'dividend'        // سود سپرده / صندوق / سهام
  | 'pension'         // مستمری / بازنشستگی / حق‌التدریس
  | 'other_income';   // سایر ورودی‌های ماهانه

export interface AssetItem {
  id: string;
  name: string;
  category: AssetCategory;
  subTypeLabel?: string; // زیرنوع دلخواه برای دسته‌بندی جزئی‌تر
  estimatedValue: number; // به ریال
  purchasePrice?: number;
  twoDaysAgoValue?: number; // ارزش ۲ روز قبل برای محاسبه درصد تغییر ۲ روز اخیر
  purchaseDate?: string;
  description?: string;
  vehicleType?: VehicleType;
  brand?: string;
  model?: string;
  year?: number;
  mileageKm?: number;
  propertyType?: string; // آپارتمان، زمین، ویلا، مغازه، رهن و...
  propertyAreaM2?: number;
  propertyMonthlyRent?: number; // اجاره ماهانه به ریال
  city?: string;
  district?: string;
  // طلا، سکه، نقره، سایر فلزات و جواهرات
  preciousSubType?: PreciousMetalSubType;
  goldGrams?: number;
  goldCarat?: number;
  coinType?: CoinType;
  coinCount?: number;
  parsianWeightMg?: number; // وزن سکه پارسیان به سوت
  otherMetalName?: string;
  stoneType?: string; // نوع سنگ قیمتی (الماس، زمرد، فیروزه...)
  caratWeight?: number; // وزن جواهر به قیراط
  jewelryCertified?: boolean; // دارای شناسنامه اصالت جواهر
  assayCode?: string; // کد انگ / ری‌گیری آب‌شده
  storageLocation?: string; // محل نگهداری (صندوق امانات، منزل...)
  // رمزارز و دارایی دیجیتال
  cryptoSymbol?: string; // BTC, ETH, USDT, TON...
  cryptoAmount?: number; // تعداد واحد
  cryptoBuyPriceUsd?: number; // قیمت خرید هر واحد به دلار
  cryptoNetwork?: string; // TRC20, ERC20, TON...
  cryptoWalletType?: 'hardware' | 'software' | 'iranian_exchange' | 'foreign_exchange';
  cryptoWalletName?: string; // لجر، تراست والت، نوبیتکس...
  cryptoStakingApr?: number; // سود سالانه استیکینگ (درصد)
  // درآمدهای ماهانه، قرارداد و کسب‌وکارها
  incomeType?: IncomeSourceType;
  businessName?: string; // نام شغل، مغازه، کارفرما یا برند
  monthlyPayout?: number; // مبلغ ورودی ثابت ماهانه به ریال
  payoutDayOfMonth?: number; // روز واریز در هر ماه (۱ تا ۳۱)
  autoAddToAssetsMonthly?: boolean; // فعال بودن تایمر پیام تایید سر هر ماه
  targetDepositAssetId?: string; // شناسه دارایی مقصد برای اضافه شدن درآمد ماهانه
  lastConfirmedYearMonth?: string; // آخرین ماه تایید یا ردشده (مثلاً 1405/09)
  incomeLogs?: IncomeConfirmationLog[]; // تاریخچه واریزهای تایید شده
  // بانک و سپرده
  bankName?: string;
  bankAccountKind?: string;
  bankInterestRate?: number;
  // بورس و صندوق
  stockSymbol?: string;
  stockUnits?: number;
  brokerName?: string;
  // ارز خارجی
  currencyCode?: string; // USD, EUR, AED...
  currencyAmount?: number;
  // طلب از دیگران و چک دریافتی
  debtorName?: string;
  debtorPhone?: string;
  dueDate?: string;
  chequeNumber?: string;
  // مالکیت، شاخص‌ها و سند
  ownership?: AssetOwnership; // مالکیت دارایی (خودم، پدر، مادر، همسر، اعضای خانواده، خانواده همسر)
  ownershipName?: string; // نام اختیاری مالک
  ownershipPath?: string[]; // مسیر درختی مالکیت (مثلاً ['ارث', 'پدر', 'پدربزرگ'])
  ownershipDetail?: string; // توضیح تکمیلی مالکیت درختی
  dollarRateAtPurchase?: number; // نرخ دلار در زمان ثبت/خرید به تومان
  inflationRateAtPurchase?: number; // نرخ تورم رسمی در آن موقع (درصد)
  goldRateAtPurchase?: number; // نرخ هر گرم طلای ۱۸ عیار در زمان ثبت/خرید به تومان
  maintenanceCost?: number; // مجموع هزینه‌های نگهداری، تعمیرات یا کارمزد تا امروز به ریال
  generatedIncome?: number; // مجموع درآمد حاصل از دارایی (اجاره، سود نقدی و...) تا امروز به ریال
  documentStatus?: string; // وضعیت فعلی سند
  documentLogs?: DocumentStatusLog[]; // تاریخچه تغییرات وضعیت سند
  note?: string; // یادداشت اختصاصی کاربر
  createdAt: string;
}

export type DebtType = 
  | 'personal_debt' // قرض و بدهی شخصی
  | 'bank_loan'     // وام بانکی
  | 'installment'   // قسط خرید کالا
  | 'cheque_issued' // چک صادر شده
  | 'promissory'    // سفته
  | 'cheque_received'; // چک دریافتی (طلب)

export interface DebtItem {
  id: string;
  title: string;
  type: DebtType;
  totalAmount: number; // ریال
  remainingAmount: number; // ریال
  monthlyPayment?: number;
  dueDayOfMonth?: number;
  dueDate?: string;
  chequeNumber?: string;
  recipientOrBank: string; // نام طرف حساب یا بانک
  counterpartyName?: string; // نام و نام خانوادگی شخص
  counterpartyPhone?: string; // شماره تلفن همراه شخص
  isPaid: boolean;
  notes?: string;
}

export interface BankTransaction {
  id: string;
  rowNumber: number;
  date: string;
  shamsiYear: string;
  shamsiMonth: string;
  description: string;
  transactionType: string;
  deposit: number;
  withdrawal: number;
  balance: number;
  docNumber: string;
  trackingCode?: string;
  counterpartyName?: string;
  categoryLabel?: string;
}

export interface UserAccount {
  name: string;
  phone: string;
  sheba: string;
  accountNumber: string;
  branchCity: string;
  openDate: string;
  isAuthenticated: boolean;
  isBiometricActive: boolean;
  securityPin?: string;
  avatarUrl?: string;
  email?: string;
  ecosystemUserId?: string;
  isCloudSynced?: boolean;
}

export type BankAccountModel = 
  | 'qarzolhasane_saving'   // قرض‌الحسنه پس‌انداز
  | 'qarzolhasane_current'  // قرض‌الحسنه جاری
  | 'short_term_deposit'    // سپرده کوتاه‌مدت عادی
  | 'salary'                // حساب حقوق و دستمزد
  | 'business'              // حساب تجاری و کسب‌وکار
  | 'investment'            // سپرده سرمایه‌گذاری و پس‌انداز
  | 'other';

export interface BankCard {
  id: string;
  bankName: string;
  customName?: string; // نام دلخواه کارت (مثلاً: کارت خرج خانه، کارت شخصی)
  bankCode: string; // blubank, resalat, pasargad, mellat, melli, sepah, saman, saderat, tejarat, etc.
  cardNumber: string; // شماره ۱۶ رقمی
  shebaNumber: string; // شماره شبا با IR
  accountNumber?: string;
  cardHolder: string;
  expireDate: string; // مثلا 1407/04 یا 07/04
  cvv2?: string;
  purpose: string; // کارکرد کارت: برای چه کاری استفاده می‌شود
  purposeCategory: 'daily_expenses' | 'loans_debt' | 'savings_investment' | 'salary_income' | 'business';
  accountModel?: BankAccountModel; // مدل حساب (قرض‌الحسنه، جاری و ...)
  accountModelLabel?: string; // برچسب مدل حساب
  balance: number; // موجودی ریال
  isDefault?: boolean;
  colorPreset: string;
  cardImageStyle?: string; // شناسه‌ی پوسته یا عکس واقعی کارت
  cardCustomImage?: string; // تصویر آپلود شده واقعی توسط کاربر
  status: 'active' | 'syncing' | 'paused';
  syncSms: boolean;
  monthlySpendEstimate?: number;
}

export interface FinancialHealthReport {
  score: number;
  level: 'عالی' | 'خوب' | 'متوسط' | 'نیازمند مراقبت' | 'بحرانی';
  netWorth: number;
  totalAssets: number;
  totalDebts: number;
  monthlyAverageCashflow: number;
  savingsRate: number;
  adviceList: string[];
}

// ابعاد مختلف زندگی برای خریدهای آینده (برگرفته از دارایی‌ها)
export type LifeDimension = 
  | 'vehicle'       // جابجایی و وسایل نقلیه (خودرو، موتور و ارتقای سواری)
  | 'property'      // مسکن، ملک و سرپناه (خرید خانه، ویلا، بازسازی و رهن)
  | 'gold'          // طلا، سکه و پشتوانه ارزش (طلا، سکه، ارز و سرمایه‌گذاری)
  | 'business'      // کسب‌وکار، شغل و ابزار کار (تجهیزات، توسعه کار، لپ‌تاپ کاری)
  | 'digital'       // فناوری، دیجیتال و لوازم شخصی (گوشی هوشمند، ساعت، گجت)
  | 'lifestyle'     // سبک زندگی، سفر و تجربه (سفر خارجی/داخلی، تفریح، آموزش)
  | 'home_comfort'  // آرامش و رفاه خانواده (جهیزیه، لوازم برقی، دکوراسیون)
  | 'debt_freedom'  // آزادی از بدهی (تسویه وام‌ها و صفر کردن اقساط)
  | 'other';        // سایر آرزوها و آینده‌های شخصی

export type FuturePriority = 'essential' | 'important' | 'dream';
export type FutureStatus = 'planning' | 'saving' | 'ready' | 'achieved';

export interface FuturePurchaseItem {
  id: string;
  orderNumber: number; // شماره ردیف از ۱ تا ۱۰۰
  title: string; // نام خرید یا هدف آینده
  dimension: LifeDimension; // بعد زندگی برگرفته از دارایی‌ها
  estimatedCost: number; // برآورد هزینه به ریال
  currentSaved: number; // مبلغ پس‌انداز شده تا الان به ریال
  targetTimeframe: string; // افق زمانی (مثلا: ۳ ماه آینده، پاییز ۱۴۰۵، ۱ سال دیگر)
  priority: FuturePriority; // اولویت (ضروری، مهم، رویایی)
  status: FutureStatus; // وضعیت خرید
  linkedAssetCategory?: AssetCategory; // دسته دارایی متناظر
  motivationNote?: string; // یادداشت انگیزه شخصی
  isAchieved: boolean; // آیا محقق و خریداری شد؟
  achievedDate?: string; // تاریخ خرید
  createdAt: string; // تاریخ ثبت
}

export type AppNavTab = 'home' | 'future' | 'transactions' | 'coach' | 'profile';


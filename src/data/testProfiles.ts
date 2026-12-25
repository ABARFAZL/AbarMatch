import {
  AssetItem,
  DebtItem,
  BankTransaction,
  FuturePurchaseItem,
  UserAccount,
  BankCard,
} from '../types';

export type TestProfileId =
  | 'empty'
  | 'full_random_1'
  | 'debtor_heavy'
  | 'employee'
  | 'gold_currency'
  | 'random_3';

export interface TestProfileBundle {
  id: TestProfileId;
  label: string;
  user: UserAccount;
  assets: AssetItem[];
  debts: DebtItem[];
  transactions: BankTransaction[];
  futurePurchases: FuturePurchaseItem[];
  cards: BankCard[];
}

function rnd(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeSampleCards(ownerName: string, count = 3): BankCard[] {
  const templates: BankCard[] = [
    {
      id: `tc-1-${rnd(10, 99)}`,
      bankName: 'بلوبانک (بانک سامان)',
      customName: 'کارت خرج روزانه',
      bankCode: 'blubank',
      cardNumber: `62198619${rnd(10000000, 99999999)}`,
      shebaNumber: 'IR450560611828001234567890',
      cardHolder: ownerName,
      expireDate: '1408/05',
      purpose: 'مخارج روزمره و خریدهای آنلاین',
      purposeCategory: 'daily_expenses',
      balance: rnd(45, 380) * 10_000_000,
      colorPreset: 'blu_neon',
      status: 'active',
      syncSms: true,
    },
    {
      id: `tc-2-${rnd(10, 99)}`,
      bankName: 'بانک پاسارگاد',
      customName: 'حساب پس‌انداز و سرمایه',
      bankCode: 'pasargad',
      cardNumber: `50222910${rnd(10000000, 99999999)}`,
      shebaNumber: 'IR650570021081001452671001',
      cardHolder: ownerName,
      expireDate: '1407/11',
      purpose: 'ذخیره سرمایه و خرید طلا',
      purposeCategory: 'savings_investment',
      balance: rnd(150, 950) * 10_000_000,
      colorPreset: 'pasargad_gold',
      status: 'active',
      syncSms: false,
    },
    {
      id: `tc-3-${rnd(10, 99)}`,
      bankName: 'بانک قرض‌الحسنه رسالت',
      customName: 'کارت اقساط و وام',
      bankCode: 'resalat',
      cardNumber: `50417211${rnd(10000000, 99999999)}`,
      shebaNumber: 'IR480700010000001004882195',
      cardHolder: ownerName,
      expireDate: '1406/09',
      purpose: 'پرداخت اقساط و تعهدات ماهانه',
      purposeCategory: 'loans_debt',
      balance: rnd(20, 140) * 10_000_000,
      colorPreset: 'resalat_teal',
      status: 'active',
      syncSms: true,
    },
  ];
  return templates.slice(0, count);
}

function makeRandomTransaction(idx: number, baseBalance: number): BankTransaction {
  const titles = [
    'واریز حقوق و پاداش',
    'خرید از سوپرمارکت و میوه',
    'واریز سود سرمایه‌گذاری',
    'کارت به کارت دریافتی',
    'پرداخت قبض و اینترنت',
    'شارژ کیف پول رمزارز',
    'هزینه کافه و رستوران',
    'درآمد فروش آنلاین',
  ];
  const isDeposit = idx % 3 === 0;
  const amount = rnd(8, 280) * 1_000_000;
  const newBalance = isDeposit ? baseBalance + amount : Math.max(0, baseBalance - amount);
  return {
    id: `tx-rnd-${Date.now()}-${idx}-${rnd(10, 99)}`,
    rowNumber: idx + 1,
    date: `1405/09/${String(rnd(1, 28)).padStart(2, '0')}`,
    shamsiYear: '1405',
    shamsiMonth: '09',
    description: titles[idx % titles.length],
    transactionType: isDeposit ? 'واریز' : 'برداشت',
    deposit: isDeposit ? amount : 0,
    withdrawal: isDeposit ? 0 : amount,
    balance: newBalance,
    docNumber: String(rnd(100000, 999999)),
  };
}

function buildRandomAsset(
  id: string,
  name: string,
  category: AssetItem['category'],
  minM: number,
  maxM: number,
  extra: Partial<AssetItem> = {}
): AssetItem {
  const current = rnd(minM, maxM) * 10_000_000; // میلیون تومان به ریال
  const buyDelta = rnd(-18, 42) / 100;
  const twoDayDelta = rnd(-8, 12) / 100;
  return {
    id: `${id}-${rnd(100, 999)}`,
    name,
    category,
    estimatedValue: current,
    purchasePrice: Math.round(current / (1 + buyDelta)),
    twoDaysAgoValue: Math.round(current / (1 + twoDayDelta)),
    purchaseDate: `140${rnd(1, 4)}/0${rnd(1, 9)}/1${rnd(0, 9)}`,
    ownership: 'self',
    createdAt: new Date().toISOString(),
    ...extra,
  };
}

export function generateTestProfile(profileId: TestProfileId): TestProfileBundle {
  if (profileId === 'empty') {
    return {
      id: 'empty',
      label: 'حالت خالی (۰)',
      user: {
        name: 'کاربر جدید',
        phone: '',
        sheba: '',
        accountNumber: '',
        branchCity: 'تهران',
        openDate: '1405/09/12',
        isAuthenticated: true,
        isBiometricActive: false,
      },
      assets: [],
      debts: [],
      transactions: [],
      futurePurchases: [],
      cards: [],
    };
  }

  if (profileId === 'full_random_1') {
    const names = ['آرش کاظمی', 'سارا مرادی', 'مهراد نوری'];
    const name = names[rnd(0, names.length - 1)];
    const assets: AssetItem[] = [
      buildRandomAsset('p1', 'آپارتمان سعادت‌آباد', 'property', 4500, 9800, {
        ownership: 'self',
        ownershipPath: ['خودم', 'از پس‌انداز'],
        propertyType: 'آپارتمان مسکونی',
        propertyAreaM2: rnd(78, 145),
      }),
      buildRandomAsset('p2', 'زمین باغی لواسان', 'property', 1800, 4200, {
        ownership: 'father',
        ownershipPath: ['ارث', 'پدر', 'پدربزرگ'],
      }),
      buildRandomAsset('g1', 'سکه امامی', 'gold', 400, 1200, {
        preciousSubType: 'coin',
        coinType: 'emami',
        coinCount: rnd(4, 16),
      }),
      buildRandomAsset('g2', 'طلای آب‌شده ۱۸ عیار', 'gold', 250, 750, {
        preciousSubType: 'melted_gold',
        goldGrams: rnd(30, 120),
        goldCarat: 18,
      }),
      buildRandomAsset('v1', 'فونیکس FX پرمیوم', 'vehicle', 1900, 2500, {
        vehicleType: 'car_suv',
        brand: 'فونیکس',
        year: 1402,
      }),
      buildRandomAsset('v2', 'وسپا پریماورا ۱۵۰', 'vehicle', 620, 820, {
        vehicleType: 'motor_scooter',
        brand: 'وسپا',
        year: 1402,
      }),
      buildRandomAsset('b1', 'سپرده بلندمدت پاسارگاد', 'bank', 350, 1400, {
        bankName: 'بانک پاسارگاد',
        bankInterestRate: 23,
      }),
      buildRandomAsset('c1', 'بیت‌کوین و تتر', 'crypto', 300, 1600, {
        cryptoSymbol: 'BTC',
        cryptoAmount: Number((rnd(5, 35) / 100).toFixed(2)),
      }),
      buildRandomAsset('k1', 'کسب‌وکار فروشگاه آنلاین', 'contract', 120, 480, {
        incomeType: 'online_business',
        businessName: 'فروشگاه اینترنتی',
        monthlyPayout: rnd(45, 160) * 10_000_000,
        payoutDayOfMonth: 5,
        autoAddToAssetsMonthly: true,
      }),
      buildRandomAsset('e1', 'پلی‌استیشن ۵ و تجهیزات', 'entertainment', 40, 95),
    ];

    const debts: DebtItem[] = [
      {
        id: `d-full-1-${rnd(10, 99)}`,
        title: 'وام مسکن و تعمیرات',
        type: 'bank_loan',
        totalAmount: 4_500_000_000,
        remainingAmount: rnd(150, 350) * 10_000_000,
        monthlyPayment: 85_000_000,
        dueDayOfMonth: 15,
        recipientOrBank: 'بانک مسکن',
        isPaid: false,
      },
      {
        id: `d-full-2-${rnd(10, 99)}`,
        title: 'قسط تجهیزات کاری',
        type: 'installment',
        totalAmount: 900_000_000,
        remainingAmount: rnd(20, 75) * 10_000_000,
        monthlyPayment: 42_000_000,
        dueDayOfMonth: 25,
        recipientOrBank: 'دیجی‌پی',
        isPaid: false,
      },
    ];

    const futurePurchases: FuturePurchaseItem[] = [
      {
        id: `fp-1-${rnd(10, 99)}`,
        orderNumber: 1,
        title: 'ارتقای خودرو به تالیسمان',
        dimension: 'vehicle',
        estimatedCost: rnd(3200, 4400) * 10_000_000,
        currentSaved: rnd(800, 1900) * 10_000_000,
        targetTimeframe: '۸ ماه آینده',
        priority: 'important',
        status: 'saving',
        linkedAssetCategory: 'vehicle',
        isAchieved: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: `fp-2-${rnd(10, 99)}`,
        orderNumber: 2,
        title: 'خرید شمش طلای ۵۰ گرمی',
        dimension: 'gold',
        estimatedCost: 2_900_000_000,
        currentSaved: rnd(600, 2100) * 10_000_000,
        targetTimeframe: '۳ ماه آینده',
        priority: 'essential',
        status: 'saving',
        linkedAssetCategory: 'gold',
        isAchieved: false,
        createdAt: new Date().toISOString(),
      },
    ];

    let bal = 4_200_000_000;
    const transactions = Array.from({ length: 10 }, (_, i) => {
      const tx = makeRandomTransaction(i, bal);
      bal = tx.balance;
      return tx;
    });

    return {
      id: 'full_random_1',
      label: 'کامل رندوم',
      user: {
        name,
        phone: `0912${rnd(1000000, 9999999)}`,
        sheba: `IR${rnd(10, 99)}056061182800${rnd(1000000000, 9999999999)}`,
        accountNumber: String(rnd(10000000, 99999999)),
        branchCity: 'تهران',
        openDate: '1402/04/18',
        isAuthenticated: true,
        isBiometricActive: true,
      },
      assets,
      debts,
      transactions,
      futurePurchases,
      cards: makeSampleCards(name, 3),
    };
  }

  if (profileId === 'employee') {
    const names = ['نیما فرهادی', 'مهدی رضایی', 'پارسا احمدی'];
    const assets: AssetItem[] = [
      buildRandomAsset('emp-1', 'دنا پلاس توربو', 'vehicle', 950, 1250, {
        vehicleType: 'car_sedan',
        ownership: 'self',
      }),
      buildRandomAsset('emp-2', 'ربع سکه و پارسیان', 'gold', 150, 420, {
        preciousSubType: 'coin',
        coinType: 'quarter_coin',
        coinCount: rnd(5, 14),
      }),
      buildRandomAsset('emp-3', 'حساب حقوق بلوبانک', 'bank', 90, 340, {
        bankName: 'بلوبانک',
      }),
      buildRandomAsset('emp-4', 'حقوق مهندسی نرم‌افزار', 'contract', 65, 140, {
        incomeType: 'salary',
        businessName: 'شرکت داده‌پرداز',
        monthlyPayout: rnd(45, 95) * 10_000_000,
        payoutDayOfMonth: 1,
        autoAddToAssetsMonthly: true,
      }),
    ];

    let bal = 1_850_000_000;
    const transactions = Array.from({ length: 6 }, (_, i) => {
      const tx = makeRandomTransaction(i, bal);
      bal = tx.balance;
      return tx;
    });

    return {
      id: 'employee',
      label: 'کارمند',
      user: {
        name: names[rnd(0, names.length - 1)],
        phone: `0935${rnd(1000000, 9999999)}`,
        sheba: `IR880120000000${rnd(100000000000, 999999999999)}`,
        accountNumber: String(rnd(10000000, 99999999)),
        branchCity: 'اصفهان',
        openDate: '1403/07/05',
        isAuthenticated: true,
        isBiometricActive: false,
      },
      assets,
      debts: [
        {
          id: `d-emp-${rnd(10, 99)}`,
          title: 'قسط خرید لپ‌تاپ',
          type: 'installment',
          totalAmount: 650_000_000,
          remainingAmount: rnd(15, 45) * 10_000_000,
          monthlyPayment: 22_000_000,
          recipientOrBank: 'اسنپ‌پی',
          isPaid: false,
        },
      ],
      transactions,
      futurePurchases: [
        {
          id: `fp-emp-${rnd(10, 99)}`,
          orderNumber: 1,
          title: 'سفر دبی و استراحت',
          dimension: 'lifestyle',
          estimatedCost: 1_200_000_000,
          currentSaved: rnd(250, 900) * 1_000_000,
          targetTimeframe: 'نوروز',
          priority: 'dream',
          status: 'saving',
          linkedAssetCategory: 'entertainment',
          isAchieved: false,
          createdAt: new Date().toISOString(),
        },
      ],
      cards: makeSampleCards('کارمند نمونه', 2),
    };
  }

  if (profileId === 'debtor_heavy') {
    const assets: AssetItem[] = [
      buildRandomAsset('deb-1', 'پژو ۲۰۷ دنده‌ای', 'vehicle', 780, 900, {
        vehicleType: 'car_hatchback',
        ownership: 'self',
      }),
      buildRandomAsset('deb-2', 'موجودی جاری بانک ملت', 'bank', 45, 110, {
        bankName: 'بانک ملت',
      }),
      buildRandomAsset('deb-3', 'درآمد کارگاه فنی', 'contract', 80, 160, {
        incomeType: 'shop_business',
        businessName: 'کارگاه تعمیرات',
        monthlyPayout: rnd(60, 120) * 10_000_000,
        payoutDayOfMonth: 10,
      }),
    ];

    const debts: DebtItem[] = [
      {
        id: `d-hv-1-${rnd(10, 99)}`,
        title: 'وام بانکی سنگین توسعه کار',
        type: 'bank_loan',
        totalAmount: 18_000_000_000,
        remainingAmount: rnd(1100, 1650) * 10_000_000,
        monthlyPayment: 240_000_000,
        dueDayOfMonth: 5,
        recipientOrBank: 'بانک صادرات',
        isPaid: false,
      },
      {
        id: `d-hv-2-${rnd(10, 99)}`,
        title: 'چک صیادی خرید تجهیزات',
        type: 'cheque_issued',
        totalAmount: 6_500_000_000,
        remainingAmount: rnd(400, 620) * 10_000_000,
        dueDate: '1405/10/18',
        recipientOrBank: 'تامین‌کننده قطعات',
        isPaid: false,
      },
      {
        id: `d-hv-3-${rnd(10, 99)}`,
        title: 'قرض شخصی ضروری',
        type: 'personal_debt',
        totalAmount: 2_500_000_000,
        remainingAmount: 2_200_000_000,
        recipientOrBank: 'برادر',
        isPaid: false,
      },
    ];

    return {
      id: 'debtor_heavy',
      label: 'کاربر مقروض',
      user: {
        name: 'سهراب کریمی',
        phone: `0912${rnd(1000000, 9999999)}`,
        sheba: `IR120190000000${rnd(100000000000, 999999999999)}`,
        accountNumber: String(rnd(10000000, 99999999)),
        branchCity: 'تهران',
        openDate: '1401/05/10',
        isAuthenticated: true,
        isBiometricActive: false,
      },
      assets,
      debts,
      transactions: Array.from({ length: 5 }, (_, i) => makeRandomTransaction(i, 400_000_000)),
      futurePurchases: [],
      cards: makeSampleCards('سهراب کریمی', 2),
    };
  }

  if (profileId === 'gold_currency') {
    const assets: AssetItem[] = [
      buildRandomAsset('gc-1', 'سکه تمام امامی', 'gold', 560, 1450, {
        preciousSubType: 'coin',
        coinType: 'emami',
        coinCount: rnd(10, 25),
      }),
      buildRandomAsset('gc-2', 'شمش طلای ۲۴ عیار', 'gold', 420, 980, {
        preciousSubType: 'melted_gold',
        goldGrams: rnd(50, 140),
        goldCarat: 24,
      }),
      buildRandomAsset('gc-3', 'نقره ساچمه ۹۹۹', 'gold', 110, 290, {
        preciousSubType: 'silver',
        goldGrams: rnd(500, 1500),
      }),
      buildRandomAsset('gc-4', 'دلار نقدی خانگی', 'currency', 450, 1100, {
        currencyCode: 'USD',
        currencyAmount: rnd(5000, 12500),
      }),
      buildRandomAsset('gc-5', 'تتر و بیت‌کوین', 'crypto', 320, 850, {
        cryptoSymbol: 'USDT',
        cryptoAmount: rnd(3500, 9500),
      }),
    ];

    return {
      id: 'gold_currency',
      label: 'فقط طلا و ارز',
      user: {
        name: 'نگار رادمنش',
        phone: `0917${rnd(1000000, 9999999)}`,
        sheba: `IR550570000000${rnd(100000000000, 999999999999)}`,
        accountNumber: String(rnd(10000000, 99999999)),
        branchCity: 'شیراز',
        openDate: '1403/02/14',
        isAuthenticated: true,
        isBiometricActive: true,
      },
      assets,
      debts: [],
      transactions: Array.from({ length: 4 }, (_, i) => makeRandomTransaction(i, 900_000_000)),
      futurePurchases: [],
      cards: makeSampleCards('نگار رادمنش', 1),
    };
  }

  // random_3: کاربر سرمایه‌گذار یا تاجر تصادفی
  const merchantNames = ['امیرحسین شریفی', 'کیانوش طاهری', 'بهنام سهرابی'];
  const assets: AssetItem[] = [
    buildRandomAsset('r3-1', 'مغازه تجاری مرکز شهر', 'property', 6200, 14000, {
      ownership: 'shared',
      ownershipPath: ['اطرافیان', 'دوستان'],
    }),
    buildRandomAsset('r3-2', 'موجودی کالا و دستگاه', 'business', 1400, 3200),
    buildRandomAsset('r3-3', 'دلار و درهم نقدی', 'currency', 750, 2100, {
      currencyCode: 'USD',
      currencyAmount: rnd(6000, 22000),
    }),
    buildRandomAsset('r3-4', 'چک دریافتی مشتری', 'receivable', 420, 1150, {
      debtorName: 'شرکت پخش آوا',
    }),
    buildRandomAsset('r3-5', 'صندوق سرمایه‌گذاری طلا', 'stock', 500, 1800),
    buildRandomAsset('r3-6', 'شمش نقره ۱ کیلویی', 'gold', 180, 420, {
      preciousSubType: 'silver',
      coinCount: rnd(2, 6),
    }),
  ];

  let bal3 = 6_400_000_000;
  const transactions = Array.from({ length: 7 }, (_, i) => {
    const tx = makeRandomTransaction(i, bal3);
    bal3 = tx.balance;
    return tx;
  });

  return {
    id: 'random_3',
    label: 'رندوم ۳',
    user: {
      name: merchantNames[rnd(0, merchantNames.length - 1)],
      phone: `0913${rnd(1000000, 9999999)}`,
      sheba: `IR450170000000${rnd(100000000000, 999999999999)}`,
      accountNumber: String(rnd(10000000, 99999999)),
      branchCity: 'کرمان',
      openDate: '1401/11/20',
      isAuthenticated: true,
      isBiometricActive: true,
    },
    assets,
    debts: [],
    transactions,
    futurePurchases: [],
    cards: makeSampleCards('امیرحسین شریفی', 3),
  };
}

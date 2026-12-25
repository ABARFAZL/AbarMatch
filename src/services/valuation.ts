import { AssetItem, CoinType } from '../types';
import { COIN_OPTIONS, CRYPTO_COIN_OPTIONS, FOREIGN_CURRENCY_OPTIONS } from '../data/assetCatalog';

// پایگاه داده و موتور تخمین قیمت تقریبی دارایی‌ها

export interface VehiclePriceItem {
  id: string;
  category: 'car' | 'motorcycle';
  typeLabel: string;
  brand: string;
  model: string;
  baseYear: number;
  estimatedPriceRials: number; // قیمت حدودی به ریال
  priceRange: string; // بازه قیمتی تقریبی به تومان
}

export const KNOWN_VEHICLES_DATABASE: VehiclePriceItem[] = [
  // خودروهای داخلی و مونتاژی
  { id: 'v-1', category: 'car', typeLabel: 'سواری', brand: 'ایران خودرو', model: 'پژو 206 تیپ 2', baseYear: 1400, estimatedPriceRials: 5800000000, priceRange: '۵۵۰ تا ۶۰۰ میلیون تومان' },
  { id: 'v-2', category: 'car', typeLabel: 'سواری', brand: 'ایران خودرو', model: 'پژو 206 تیپ 5', baseYear: 1399, estimatedPriceRials: 6500000000, priceRange: '۶۳۰ تا ۶۸۰ میلیون تومان' },
  { id: 'v-3', category: 'car', typeLabel: 'هاچ‌بک', brand: 'ایران خودرو', model: 'پژو 207i دنده‌ای', baseYear: 1402, estimatedPriceRials: 8200000000, priceRange: '۸۰۰ تا ۸۵۰ میلیون تومان' },
  { id: 'v-4', category: 'car', typeLabel: 'هاچ‌بک', brand: 'ایران خودرو', model: 'پژو 207i اتوماتیک سقف شیشه‌ای', baseYear: 1402, estimatedPriceRials: 10800000000, priceRange: '۱ میلیارد و ۵۰ تا ۱ میلیارد و ۱۰۰ میلیون تومان' },
  { id: 'v-5', category: 'car', typeLabel: 'سواری', brand: 'ایران خودرو', model: 'دنا پلاس توربو اتوماتیک', baseYear: 1402, estimatedPriceRials: 11200000000, priceRange: '۱ میلیارد و ۱۰۰ تا ۱ میلیارد و ۱۸۰ میلیون تومان' },
  { id: 'v-6', category: 'car', typeLabel: 'سواری', brand: 'ایران خودرو', model: 'تارا اتوماتیک V4', baseYear: 1403, estimatedPriceRials: 11500000000, priceRange: '۱ میلیارد و ۱۲۰ تا ۱ میلیارد و ۲۰۰ میلیون تومان' },
  { id: 'v-7', category: 'car', typeLabel: 'سواری', brand: 'ایران خودرو', model: 'پژو پارس سال XU7P', baseYear: 1402, estimatedPriceRials: 7400000000, priceRange: '۷۲۰ تا ۷۶۰ میلیون تومان' },
  { id: 'v-8', category: 'car', typeLabel: 'هاچ‌بک', brand: 'سایپا', model: 'کوییک R دنده‌ای', baseYear: 1402, estimatedPriceRials: 4700000000, priceRange: '۴۵۰ تا ۴۹۰ میلیون تومان' },
  { id: 'v-9', category: 'car', typeLabel: 'سواری', brand: 'سایپا', model: 'ساینا S دنده‌ای', baseYear: 1402, estimatedPriceRials: 4800000000, priceRange: '۴۶۰ تا ۵۰۰ میلیون تومان' },
  { id: 'v-10', category: 'car', typeLabel: 'سواری', brand: 'سایپا', model: 'شاهین G دنده‌ای', baseYear: 1402, estimatedPriceRials: 7800000000, priceRange: '۷۶۰ تا ۸۱۰ میلیون تومان' },
  { id: 'v-11', category: 'car', typeLabel: 'شاسی‌بلند', brand: 'مدیران خودرو', model: 'فونیکس FX اکسلنت', baseYear: 1402, estimatedPriceRials: 22000000000, priceRange: '۲ میلیارد و ۱۰۰ تا ۲ میلیارد و ۳۰۰ میلیون تومان' },
  { id: 'v-12', category: 'car', typeLabel: 'شاسی‌بلند', brand: 'بهمن موتور', model: 'فیدلیتی پرایم ۷ نفره', baseYear: 1402, estimatedPriceRials: 21500000000, priceRange: '۲ میلیارد و ۱۰۰ تا ۲ میلیارد و ۲۵۰ میلیون تومان' },
  { id: 'v-13', category: 'car', typeLabel: 'شاسی‌بلند', brand: 'ایران خودرو', model: 'هایما S7 پلاس توربو', baseYear: 1402, estimatedPriceRials: 18500000000, priceRange: '۱ میلیارد و ۸۰۰ تا ۱ میلیارد و ۹۰۰ میلیون تومان' },
  { id: 'v-14', category: 'car', typeLabel: 'سواری', brand: 'هیوندای', model: 'سانتافه ix45 فول', baseYear: 2017, estimatedPriceRials: 36000000000, priceRange: '۳ میلیارد و ۵۰۰ تا ۳ میلیارد و ۸۰۰ میلیون تومان' },
  { id: 'v-15', category: 'car', typeLabel: 'سواری', brand: 'کیا', model: 'اپتیما JF فول', baseYear: 2017, estimatedPriceRials: 34000000000, priceRange: '۳ میلیارد و ۳۰۰ تا ۳ میلیارد و ۶۰۰ میلیون تومان' },

  // موتور سیکلت‌ها
  { id: 'm-1', category: 'motorcycle', typeLabel: 'اسکوتر شهری', brand: 'کویر موتور', model: 'طرح کلیک S2 150', baseYear: 1403, estimatedPriceRials: 1450000000, priceRange: '۱۴۰ تا ۱۵۵ میلیون تومان' },
  { id: 'm-2', category: 'motorcycle', typeLabel: 'اسکوتر لوکس', brand: 'وسپا (Vespa)', model: 'پریماورا 150', baseYear: 1402, estimatedPriceRials: 7500000000, priceRange: '۷۰۰ تا ۸۰۰ میلیون تومان' },
  { id: 'm-3', category: 'motorcycle', typeLabel: 'شهری / استریت', brand: 'هوندا', model: 'CG 125 استارتی', baseYear: 1402, estimatedPriceRials: 850000000, priceRange: '۸۰ تا ۹۰ میلیون تومان' },
  { id: 'm-4', category: 'motorcycle', typeLabel: 'شهری / اسپرت', brand: 'باجاج (پالس)', model: 'NS 200 انژکتور', baseYear: 1402, estimatedPriceRials: 2700000000, priceRange: '۲۶۰ تا ۲۸۵ میلیون تومان' },
  { id: 'm-5', category: 'motorcycle', typeLabel: 'شهری / اسپرت', brand: 'بنلی (Benelli)', model: 'TNT 250 دو سیلندر', baseYear: 1402, estimatedPriceRials: 3800000000, priceRange: '۳۶۰ تا ۴۰۰ میلیون تومان' },
  { id: 'm-6', category: 'motorcycle', typeLabel: 'تریل / آفرود', brand: 'فلات', model: 'تریل 250', baseYear: 1402, estimatedPriceRials: 1950000000, priceRange: '۱۸۵ تا ۲۰۵ میلیون تومان' },
  { id: 'm-7', category: 'motorcycle', typeLabel: 'اسکوتر اقتصادی', brand: 'نیرو موتور', model: 'طرح آیروکس NVX 155', baseYear: 1403, estimatedPriceRials: 1750000000, priceRange: '۱۶۵ تا ۱۸۵ میلیون تومان' },
  { id: 'm-8', category: 'motorcycle', typeLabel: 'موتور سنگین', brand: 'یاماها', model: 'R3 300cc', baseYear: 1402, estimatedPriceRials: 7200000000, priceRange: '۷۰۰ تا ۷۵۰ میلیون تومان' },
];

export const PROPERTY_BENCHMARK_PRICES: Record<string, { avgMeterPriceRial: number; label: string }> = {
  'کرمان': { avgMeterPriceRial: 520000000, label: 'کرمان (متوسط متری ۵۲ میلیون تومان)' },
  'تهران': { avgMeterPriceRial: 1250000000, label: 'تهران (متوسط متری ۱۲۵ میلیون تومان)' },
  'مشهد': { avgMeterPriceRial: 680000000, label: 'مشهد (متوسط متری ۶۸ میلیون تومان)' },
  'اصفهان': { avgMeterPriceRial: 720000000, label: 'اصفهان (متوسط متری ۷۲ میلیون تومان)' },
  'شیراز': { avgMeterPriceRial: 650000000, label: 'شیراز (متوسط متری ۶۵ میلیون تومان)' },
  'سایر شهرها': { avgMeterPriceRial: 380000000, label: 'سایر شهرستان‌ها (متوسط متری ۳۸ میلیون تومان)' },
};

export const GOLD_CURRENT_PRICES = {
  gold18kGramRials: 565000000, // هر گرم طلای ۱۸ عیار (~5.65 میلیون تومان)
  silver999GramRials: 950000, // هر گرم نقره ۹۹۹ (~95 هزار تومان)
  coinEmamiRials: 565000000,  // سکه تمام امامی (~56.5 میلیون تومان)
  halfCoinRials: 305000000,   // نیم سکه (~30.5 میلیون تومان)
  quarterCoinRials: 185000000 // ربع سکه (~18.5 میلیون تومان)
};

export const valuationEngine = {
  // جستجوی خودرو یا موتور
  searchVehicles(query: string, category?: 'car' | 'motorcycle'): VehiclePriceItem[] {
    const q = query.trim().toLowerCase();
    return KNOWN_VEHICLES_DATABASE.filter(item => {
      const matchCat = category ? item.category === category : true;
      const matchQuery = !q || item.model.toLowerCase().includes(q) || item.brand.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  },

  // تخمین قیمت وسیله نقلیه بر اساس سال و کارکرد
  estimateVehicleValue(item: VehiclePriceItem, userYear: number = 1402, mileageKm: number = 20000): number {
    let price = item.estimatedPriceRials;
    const yearDiff = (item.baseYear || 1402) - userYear;
    // افت قیمت سالانه حدود ۴ درصد
    if (yearDiff > 0) {
      price = price * Math.pow(0.96, yearDiff);
    } else if (yearDiff < 0) {
      price = price * Math.pow(1.04, Math.abs(yearDiff));
    }
    // افت قیمت کارکرد
    if (mileageKm > 60000) {
      price = price * 0.92;
    } else if (mileageKm < 10000) {
      price = price * 1.05;
    }
    return Math.round(price);
  },

  // تخمین قیمت ملک بر اساس شهر و متراژ
  estimateProperty(city: string, areaM2: number): number {
    const cityInfo = PROPERTY_BENCHMARK_PRICES[city] || PROPERTY_BENCHMARK_PRICES['کرمان'];
    return Math.round(cityInfo.avgMeterPriceRial * areaM2);
  },

  // تخمین ارزش طلا
  estimateGold(grams: number, carat: number = 18): number {
    const base18 = GOLD_CURRENT_PRICES.gold18kGramRials;
    const factor = carat / 18;
    return Math.round(grams * base18 * factor);
  },

  // تخمین ارزش انواع سکه
  estimateCoin(coinType: CoinType, count: number = 1, parsianWeightMg: number = 1000): number {
    const coin = COIN_OPTIONS.find(c => c.id === coinType);
    if (!coin) return 0;
    if (coinType === 'parsian') {
      const unitToman = (coin.approxPriceToman * parsianWeightMg) / 1000;
      return Math.round(unitToman * count * 10);
    }
    return Math.round(coin.approxPriceToman * count * 10);
  },

  // تخمین ارزش نقره بر اساس وزن و عیار
  estimateSilver(grams: number, purity: number = 999): number {
    const base999 = GOLD_CURRENT_PRICES.silver999GramRials;
    return Math.round(grams * base999 * (purity / 999));
  },

  // تخمین ارزش رمزارز بر اساس تعداد واحد و نرخ دلار روز
  estimateCrypto(symbol: string, amount: number, customUsdPrice?: number): number {
    const found = CRYPTO_COIN_OPTIONS.find(c => c.symbol === symbol);
    const usdPrice = customUsdPrice !== undefined && customUsdPrice > 0
      ? customUsdPrice
      : (found?.approxUsdPrice || 1);
    const currentDollarToman = 88500;
    return Math.round(amount * usdPrice * currentDollarToman * 10);
  },

  // تخمین ارزش ارز خارجی
  estimateForeignCurrency(code: string, amount: number): number {
    const found = FOREIGN_CURRENCY_OPTIONS.find(c => c.code === code);
    const unitToman = found?.approxToman || 88500;
    return Math.round(amount * unitToman * 10);
  },

  // دریافت سال، ماه و روز شمسی امروز برای تایمر سررسید درآمدهای ماهانه
  getCurrentPersianParts(): { year: number; month: number; day: number; yearMonthKey: string } {
    const raw = normalizeDigits(
      new Intl.DateTimeFormat('fa-IR-u-nu-latn', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date())
    );
    const parts = raw.split(/[\/\-]/);
    const year = parseInt(parts[0], 10) || 1405;
    const month = parseInt(parts[1], 10) || 9;
    const day = parseInt(parts[2], 10) || 1;
    const yearMonthKey = `${year}/${String(month).padStart(2, '0')}`;
    return { year, month, day, yearMonthKey };
  },

  // لیست درآمدهایی که سررسید تایمر ماهانه‌شان رسیده و منتظر تایید کاربر در صفحه خانه هستند
  getPendingMonthlyIncomes(assets: AssetItem[]): AssetItem[] {
    const { day, yearMonthKey } = this.getCurrentPersianParts();
    return assets.filter((asset) => {
      if (!asset.autoAddToAssetsMonthly) return false;
      if (!asset.monthlyPayout || asset.monthlyPayout <= 0) return false;
      if (asset.lastConfirmedYearMonth === yearMonthKey) return false;
      const dueDay = asset.payoutDayOfMonth || 1;
      return day >= dueDay;
    });
  },

  // محاسبه روزهای مانده تا سررسید واریزی بعدی
  getDaysUntilNextPayout(payoutDayOfMonth: number = 1, alreadyConfirmedThisMonth: boolean = false): number {
    const { month, day } = this.getCurrentPersianParts();
    const safeDue = Math.min(31, Math.max(1, payoutDayOfMonth));
    if (!alreadyConfirmedThisMonth && day <= safeDue) {
      return safeDue - day;
    }
    const monthLength = month <= 6 ? 31 : month <= 11 ? 30 : 29;
    return Math.max(1, monthLength - day + safeDue);
  },

  // تاریخچه و نرخ‌های اقتصادی (دلار، تورم و طلا)
  getEconomicSnapshotForDate(dateStr?: string) {
    const normalizedDate = normalizeDigits(dateStr || '');
    let year = '1404';
    let month = 6;

    if (normalizedDate) {
      const yearMatch = normalizedDate.match(/(13\d\d|14\d\d)/);
      if (yearMatch) {
        year = yearMatch[1];
      }
      const parts = normalizedDate.split(/[\/\-]/);
      if (parts.length >= 2) {
        const parsedMonth = parseInt(parts[1], 10);
        if (!isNaN(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12) {
          month = parsedMonth;
        }
      }
    }

    const currentSnapshot = { dollarRateToman: 88500, inflationRatePercent: 32.5, goldGramToman: 5650000 };
    const historical = ECONOMIC_YEAR_TABLE[year] || ECONOMIC_YEAR_TABLE['1404'];

    return {
      year,
      month,
      historical,
      current: currentSnapshot,
    };
  },

  // تحلیل ساده و کامل ارزش خرید به نرخ امروز + سری زمانی نمودار سود و زیان
  analyzeAssetPerformance(asset: AssetItem): AssetPerformanceAnalysis {
    const dateRef = asset.purchaseDate || asset.createdAt || '1404/01/01';
    const econ = this.getEconomicSnapshotForDate(dateRef);
    const startYearNum = Math.min(1405, Math.max(1398, parseInt(econ.year, 10) || 1404));
    const startMonthNum = econ.month || 6;

    const currentValToman = Math.round((asset.estimatedValue || 0) / 10);
    const hasPurchasePrice = Boolean(asset.purchasePrice && asset.purchasePrice > 0);
    const purchasePriceToman = hasPurchasePrice ? Math.round((asset.purchasePrice || 0) / 10) : currentValToman;

    const dollarAtReg = asset.dollarRateAtPurchase || econ.historical.dollarRateToman;
    const inflationAtReg = asset.inflationRateAtPurchase || econ.historical.inflationRatePercent;
    const goldAtReg = asset.goldRateAtPurchase || econ.historical.goldGramToman;

    const currentDollar = econ.current.dollarRateToman;
    const currentGold = econ.current.goldGramToman;

    const currentTotalMonths = 1405 * 12 + 9; // آذر ۱۴۰۵
    const startTotalMonths = Math.min(currentTotalMonths - 1, startYearNum * 12 + startMonthNum);
    const elapsedMonths = Math.max(1, currentTotalMonths - startTotalMonths);

    // محاسبه ضریب تورم تجمعی در طول زمان سپری‌شده
    const elapsedYears = elapsedMonths / 12;
    const avgAnnualInflation = (inflationAtReg + econ.current.inflationRatePercent) / 200;
    const cumulativeInflationFactor = Math.pow(1 + avgAnnualInflation, elapsedYears);

    const dollarFactor = dollarAtReg > 0 ? currentDollar / dollarAtReg : 1;
    const goldFactor = goldAtReg > 0 ? currentGold / goldAtReg : 1;

    // شاخص ترکیبی قدرت خرید امروز (تورم + دلار + طلا)
    const combinedPurchasingFactor = Math.max(
      1,
      cumulativeInflationFactor * 0.45 + dollarFactor * 0.35 + goldFactor * 0.20
    );

    const maintenanceToman = Math.round((asset.maintenanceCost || 0) / 10);
    const incomeToman = Math.round((asset.generatedIncome || 0) / 10);

    // چند خریدی به ارزش پول امروز (با احتساب هزینه نگهداری و کسر درآمد دریافتی)
    const inflationOnlyEquivalentToman = Math.round(purchasePriceToman * cumulativeInflationFactor);
    const dollarEquivalentToman = Math.round(purchasePriceToman * dollarFactor);
    const goldEquivalentToman = Math.round(purchasePriceToman * goldFactor);
    const todayEquivalentCostToman = Math.max(
      0,
      Math.round(purchasePriceToman * combinedPurchasingFactor) + maintenanceToman - incomeToman
    );

    const nominalProfitLossToman = currentValToman - purchasePriceToman;
    const nominalProfitLossPercent = purchasePriceToman > 0
      ? Math.round((nominalProfitLossToman / purchasePriceToman) * 1000) / 10
      : 0;

    const realProfitLossToman = currentValToman - todayEquivalentCostToman;
    const realProfitLossPercent = todayEquivalentCostToman > 0
      ? Math.round((realProfitLossToman / todayEquivalentCostToman) * 1000) / 10
      : 0;

    // تولید نقاط نمودار روند سود و زیان در طول زمان
    const pointCount = Math.min(10, Math.max(5, Math.ceil(elapsedMonths / 3) + 1));
    const timeline: AssetTimelinePoint[] = [];

    for (let i = 0; i < pointCount; i++) {
      const progress = pointCount === 1 ? 1 : i / (pointCount - 1);
      const pointMonths = Math.round(startTotalMonths + progress * elapsedMonths);
      const pYear = Math.floor((pointMonths - 1) / 12);
      const pMonth = ((pointMonths - 1) % 12) + 1;

      const label = i === 0
        ? 'زمان خرید'
        : i === pointCount - 1
          ? 'امروز'
          : `${pYear}/${String(pMonth).padStart(2, '0')}`;

      // رشد تدریجی شاخص قدرت خرید از زمان خرید تا نقطه i
      const factorAtPoint = 1 + (combinedPurchasingFactor - 1) * Math.pow(progress, 1.05);
      const netFlowAtPoint = (maintenanceToman - incomeToman) * progress;
      const adjustedCostAtPoint = Math.round(purchasePriceToman * factorAtPoint + netFlowAtPoint);

      // مدل‌سازی نوسان واقعی بازار دارایی بین قیمت خرید تا قیمت امروز بر اساس ماهیت دسته
      let marketProgress = progress;
      if (asset.category === 'gold' || asset.category === 'crypto' || asset.category === 'currency') {
        // نوسان فصلی بیشتر برای بازارهای مالی و طلا
        marketProgress = Math.max(0, Math.min(1.12, progress + Math.sin(progress * Math.PI * 2.2) * 0.09));
      } else if (asset.category === 'vehicle') {
        // خودرو معمولاً در دوره‌هایی از دلار عقب می‌ماند و بعد جهش می‌کند
        marketProgress = Math.max(0, Math.pow(progress, 1.18) - Math.sin(progress * Math.PI) * 0.08);
      } else if (asset.category === 'property') {
        // ملک رشد پلکانی دارد
        marketProgress = Math.max(0, Math.pow(progress, 0.92) + Math.sin(progress * Math.PI * 1.5) * 0.04);
      }

      if (i === 0) marketProgress = 0;
      if (i === pointCount - 1) marketProgress = 1;

      const marketValAtPoint = i === pointCount - 1
        ? currentValToman
        : Math.round(purchasePriceToman + (currentValToman - purchasePriceToman) * marketProgress);

      const plToman = marketValAtPoint - adjustedCostAtPoint;
      const plPercent = adjustedCostAtPoint > 0
        ? Math.round((plToman / adjustedCostAtPoint) * 1000) / 10
        : 0;

      timeline.push({
        label,
        date: `${pYear}/${String(pMonth).padStart(2, '0')}`,
        marketValueToman: marketValAtPoint,
        adjustedCostToman: adjustedCostAtPoint,
        profitLossToman: plToman,
        profitLossPercent: plPercent,
      });
    }

    const maxProfitPoint = timeline.reduce((best, p) => (p.profitLossPercent > best.profitLossPercent ? p : best), timeline[0]);
    const maxLossPoint = timeline.reduce((worst, p) => (p.profitLossPercent < worst.profitLossPercent ? p : worst), timeline[0]);

    return {
      hasPurchasePrice,
      purchaseDateLabel: dateRef,
      purchasePriceToman,
      currentValToman,
      todayEquivalentCostToman,
      inflationOnlyEquivalentToman,
      dollarEquivalentToman,
      goldEquivalentToman,
      nominalProfitLossToman,
      nominalProfitLossPercent,
      realProfitLossToman,
      realProfitLossPercent,
      maintenanceToman,
      incomeToman,
      dollarAtReg,
      currentDollar,
      inflationAtReg,
      goldAtReg,
      currentGold,
      timeline,
      maxProfitPoint,
      maxLossPoint,
    };
  }
};

export interface AssetTimelinePoint {
  label: string;
  date: string;
  marketValueToman: number;
  adjustedCostToman: number;
  profitLossToman: number;
  profitLossPercent: number;
}

export interface AssetPerformanceAnalysis {
  hasPurchasePrice: boolean;
  purchaseDateLabel: string;
  purchasePriceToman: number;
  currentValToman: number;
  todayEquivalentCostToman: number;
  inflationOnlyEquivalentToman: number;
  dollarEquivalentToman: number;
  goldEquivalentToman: number;
  nominalProfitLossToman: number;
  nominalProfitLossPercent: number;
  realProfitLossToman: number;
  realProfitLossPercent: number;
  maintenanceToman: number;
  incomeToman: number;
  dollarAtReg: number;
  currentDollar: number;
  inflationAtReg: number;
  goldAtReg: number;
  currentGold: number;
  timeline: AssetTimelinePoint[];
  maxProfitPoint: AssetTimelinePoint;
  maxLossPoint: AssetTimelinePoint;
}

const ECONOMIC_YEAR_TABLE: Record<string, { dollarRateToman: number; inflationRatePercent: number; goldGramToman: number }> = {
  '1398': { dollarRateToman: 13500, inflationRatePercent: 34.8, goldGramToman: 460000 },
  '1399': { dollarRateToman: 24500, inflationRatePercent: 47.1, goldGramToman: 1080000 },
  '1400': { dollarRateToman: 28500, inflationRatePercent: 40.2, goldGramToman: 1250000 },
  '1401': { dollarRateToman: 45000, inflationRatePercent: 46.5, goldGramToman: 2200000 },
  '1402': { dollarRateToman: 52000, inflationRatePercent: 41.2, goldGramToman: 2650000 },
  '1403': { dollarRateToman: 61500, inflationRatePercent: 38.5, goldGramToman: 3600000 },
  '1404': { dollarRateToman: 73500, inflationRatePercent: 35.0, goldGramToman: 4850000 },
  '1405': { dollarRateToman: 88500, inflationRatePercent: 32.5, goldGramToman: 5650000 },
};

function normalizeDigits(str: string): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return str.replace(/[۰-۹٠-٩]/g, (ch) => {
    const pIdx = persian.indexOf(ch);
    if (pIdx !== -1) return String(pIdx);
    const aIdx = arabic.indexOf(ch);
    if (aIdx !== -1) return String(aIdx);
    return ch;
  });
}

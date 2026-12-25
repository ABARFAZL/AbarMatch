import { BankTransaction, AssetItem, DebtItem, FinancialHealthReport } from '../types';

export const financialAIService = {
  // محاسبه گزارش جامع هوش مالی
  calculateFinancialReport(
    transactions: BankTransaction[],
    assets: AssetItem[],
    debts: DebtItem[]
  ): FinancialHealthReport {
    // مجموع دارایی‌ها
    const totalAssets = assets.reduce((sum, a) => sum + (a.estimatedValue || 0), 0);
    // مجموع بدهی‌ها
    const totalDebts = debts.filter(d => !d.isPaid).reduce((sum, d) => sum + (d.remainingAmount || 0), 0);
    // خالص ثروت
    const netWorth = totalAssets - totalDebts;

    // مجموع واریز و برداشت سالانه
    const totalDeposits = transactions.reduce((sum, t) => sum + (t.deposit || 0), 0);
    const totalWithdrawals = transactions.reduce((sum, t) => sum + (t.withdrawal || 0), 0);

    // محاسبه امتیاز سلامت مالی (0 تا 100)
    let score = 50;
    
    // نسبت بدهی به دارایی
    if (totalAssets > 0) {
      const debtRatio = totalDebts / totalAssets;
      if (debtRatio < 0.1) score += 20;
      else if (debtRatio < 0.3) score += 10;
      else if (debtRatio > 0.6) score -= 20;
    }

    // مقایسه دخل و خرج سالانه
    if (totalDeposits >= totalWithdrawals) {
      score += 15;
    } else {
      score -= 10;
    }

    // تنوع در سبد دارایی‌ها (داشتن طلا، ملک، ماشین، نقدینگی)
    const uniqueCategories = new Set(assets.map(a => a.category));
    if (uniqueCategories.size >= 4) score += 15;
    else if (uniqueCategories.size >= 2) score += 10;

    score = Math.max(10, Math.min(98, score));

    let level: FinancialHealthReport['level'] = 'خوب';
    if (score >= 85) level = 'عالی';
    else if (score >= 70) level = 'خوب';
    else if (score >= 50) level = 'متوسط';
    else if (score >= 35) level = 'نیازمند مراقبت';
    else level = 'بحرانی';

    // توصیه‌های آموزشی و ملموس هوش مالی
    const adviceList: string[] = [];

    // بررسی هزینه‌های مکرر اینترنت و شارژ
    const internetSpent = transactions
      .filter(t => t.categoryLabel === 'بسته اینترنت' || t.categoryLabel === 'شارژ سیم‌کارت')
      .reduce((sum, t) => sum + t.withdrawal, 0);

    if (internetSpent > 20000000) { // بالای ۲ میلیون تومان
      adviceList.push(
        `💡 بررسی بسته‌های اینترنت: شما در این یک سال حدود ${(Math.round(internetSpent / 10000000)).toLocaleString('fa-IR')} میلیون تومان برای خرید بسته‌های هفتگی پرداخت کرده‌اید. با خرید بسته‌های بلندمدت (۳ ماهه یا ۶ ماهه) می‌توانید تا ۴۰٪ در این هزینه صرفه‌جویی کنید.`
      );
    }

    // بررسی کارمزدهای بانکی
    const feeSpent = transactions
      .filter(t => t.transactionType === 'کارمزد' || t.categoryLabel === 'کارمزد بانکی')
      .reduce((sum, t) => sum + t.withdrawal, 0);

    if (feeSpent > 1000000) {
      adviceList.push(
        `🏦 صرفه‌جویی در کارمزدها: شما بیش از ${(Math.round(feeSpent / 10000)).toLocaleString('fa-IR')} هزار تومان بابت کارمزدهای انتقال خرد پل و کارت‌به‌کارت پرداخت کرده‌اید. تجمیع انتقال‌ها کارمزد را به صفر نزدیک می‌کند.`
      );
    }

    // توصیه برای صندوق پس‌انداز اضطراری
    const liquidCash = assets.filter(a => a.category === 'bank').reduce((sum, a) => sum + a.estimatedValue, 0);
    if (liquidCash < 100000000) { // کمتر از ۱۰ میلیون تومان
      adviceList.push(
        '🛡️ ساخت صندوق اضطراری: نقدینگی حساب بانکی شما در حال حاضر کم است. پیشنهاد می‌کنیم همیشه معادل حداقل ۲ تا ۳ ماه هزینه‌های ضروری زندگی را در یک صندوق درآمد ثابت یا حساب جاری پشتیبان نگه دارید.'
      );
    }

    // تنوع در طلا و حفظ ارزش در برابر تورم
    const hasGold = assets.some(a => a.category === 'gold');
    if (!hasGold) {
      adviceList.push(
        '✨ سرمایه‌گذاری امن: بخشی از درآمدهای مازاد ماهانه را به طلای آب‌شده یا سکه‌های خرد (مثل ربع یا گرمی) تبدیل کنید تا ارزش پول در گذر زمان حفظ شود.'
      );
    } else {
      adviceList.push(
        '🏆 تبریک بابت سبد طلایی: شما سهم مناسبی از طلا و دارایی‌های ضدتورمی دارید که امنیت مالی شما را به شدت بالا برده است.'
      );
    }

    // وضعیت اقساط و بدهی‌ها
    if (totalDebts > 0) {
      adviceList.push(
        `📅 مدیریت اقساط: مجموع کل بدهی‌ها و اقساط باقیمانده شما ${(Math.round(totalDebts / 10000000)).toLocaleString('fa-IR')} میلیون تومان است. اولویت پرداخت را روی وام‌های با سود بالاتر بگذارید.`
      );
    }

    return {
      score,
      level,
      netWorth,
      totalAssets,
      totalDebts,
      monthlyAverageCashflow: Math.round((totalDeposits - totalWithdrawals) / 12),
      savingsRate: totalDeposits > 0 ? Math.round(Math.max(0, (totalDeposits - totalWithdrawals) / totalDeposits * 100)) : 0,
      adviceList
    };
  },

  // محاسبه هزینه‌های پنهان و نشت مالی در یک سال
  calculateFinancialLeaks(transactions: BankTransaction[]) {
    // هزینه‌های زیر ۵۰۰ هزار تومان تکراری
    const microExpenses = transactions
      .filter(t => t.withdrawal > 0 && t.withdrawal <= 5000000)
      .reduce((sum, t) => sum + t.withdrawal, 0);

    const feeSpent = transactions
      .filter(t => t.transactionType === 'کارمزد' || t.categoryLabel === 'کارمزد بانکی')
      .reduce((sum, t) => sum + t.withdrawal, 0);

    const subscriptionSpent = transactions
      .filter(t => t.categoryLabel === 'بسته اینترنت' || t.categoryLabel === 'شارژ سیم‌کارت' || t.description.includes('اسنپ') || t.description.includes('تپسی'))
      .reduce((sum, t) => sum + t.withdrawal, 0);

    return {
      microExpenses,
      feeSpent,
      subscriptionSpent,
      totalLeakage: feeSpent + Math.round(microExpenses * 0.3) + Math.round(subscriptionSpent * 0.25)
    };
  },

  // تبدیل مبلغ به ساعت کار مفید
  calculateWorkHoursEquivalent(amountRials: number, monthlyIncomeRials: number = 250000000) {
    const hourlyIncome = Math.max(100000, monthlyIncomeRials / (26 * 8)); // فرض ۲۶ روز کاری و ۸ ساعت
    const hours = Math.round((amountRials / hourlyIncome) * 10) / 10;
    const days = Math.round((hours / 8) * 10) / 10;
    return { hours, days, hourlyIncome };
  },

  // شبیه‌ساز افت ریال در برابر طلا
  simulateCashVsGold(cashAmountToman: number, years: number = 3) {
    // فرض تورم سالانه ۴۵٪ و رشد طلا سالانه ۵۵٪
    const futureCashPower = Math.round(cashAmountToman / Math.pow(1.45, years));
    const futureGoldValue = Math.round(cashAmountToman * Math.pow(1.55, years));
    return { futureCashPower, futureGoldValue };
  },

  // صندوق اضطراری و دوام زندگی
  calculateEmergencyFundSurvival(liquidRials: number, monthlyExpenseRials: number) {
    if (monthlyExpenseRials <= 0) return 0;
    return Math.round((liquidRials / monthlyExpenseRials) * 10) / 10;
  }
};

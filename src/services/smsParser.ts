import { BankTransaction } from '../types';

export interface ParsedSmsResult {
  bankName: string;
  type: 'واریز' | 'برداشت' | 'خرید' | 'انتقال' | 'نامشخص';
  amount: number; // به ریال
  balance?: number; // به ریال
  date: string;
  cardOrAccount?: string;
  rawText: string;
}

export const smsParserService = {
  parseBankSms(smsText: string): ParsedSmsResult | null {
    if (!smsText || smsText.trim().length < 5) return null;
    const text = smsText.trim();

    // تشخیص بانک
    let bankName = 'بانک نامشخص';
    if (text.includes('بلو') || text.includes('blubank')) bankName = 'بلوبانک';
    else if (text.includes('سامان')) bankName = 'بانک سامان';
    else if (text.includes('ملت')) bankName = 'بانک ملت';
    else if (text.includes('ملی')) bankName = 'بانک ملی';
    else if (text.includes('رسالت')) bankName = 'بانک قرض‌الحسنه رسالت';
    else if (text.includes('تجارت')) bankName = 'بانک تجارت';
    else if (text.includes('سپه')) bankName = 'بانک سپه';
    else if (text.includes('پاسارگاد')) bankName = 'بانک پاسارگاد';
    else if (text.includes('پارسیان')) bankName = 'بانک پارسیان';
    else if (text.includes('شهر')) bankName = 'بانک شهر';
    else if (text.includes('کشاورزی')) bankName = 'بانک کشاورزی';

    // تشخیص نوع تراکنش
    let type: 'واریز' | 'برداشت' | 'خرید' | 'انتقال' | 'نامشخص' = 'نامشخص';
    if (text.includes('خرید') || text.includes('پایانه فروشگاهی') || text.includes('POS')) {
      type = 'خرید';
    } else if (text.includes('واریز') || text.includes('انتقال از') || text.includes('+')) {
      type = 'واریز';
    } else if (text.includes('برداشت') || text.includes('انتقال به') || text.includes('-')) {
      type = 'برداشت';
    } else if (text.includes('انتقال')) {
      type = 'انتقال';
    }

    // استخراج مبالغ با ارقام و کاما
    // نمونه‌ها: 1,500,000 ریال یا 150000 تومان
    let amount = 0;
    const isToman = text.includes('تومان');

    const amountMatch = text.match(/(?:مبلغ|واریز|برداشت|خرید)?\s*[:\s]*([0-9,]+)\s*(?:ریال|تومان)/);
    if (amountMatch) {
      const numStr = amountMatch[1].replace(/,/g, '');
      amount = parseInt(numStr, 10);
      if (isToman) {
        amount = amount * 10; // تبدیل تومان به ریال
      }
    } else {
      // جستجوی هر عدد بالای ۱۰۰۰
      const genericNumbers = text.match(/[0-9,]{4,}/g);
      if (genericNumbers && genericNumbers.length > 0) {
        const candidate = parseInt(genericNumbers[0].replace(/,/g, ''), 10);
        if (!isNaN(candidate)) {
          amount = isToman ? candidate * 10 : candidate;
        }
      }
    }

    // استخراج مانده موجودی
    let balance: number | undefined;
    const balanceMatch = text.match(/(?:موجودی|مانده)\s*[:\s]*([0-9,]+)/);
    if (balanceMatch) {
      const bStr = balanceMatch[1].replace(/,/g, '');
      const bNum = parseInt(bStr, 10);
      if (!isNaN(bNum)) {
        balance = isToman ? bNum * 10 : bNum;
      }
    }

    // استخراج تاریخ/ساعت یا استفاده از زمان جاری
    const now = new Date();
    const dateStr = `${now.toLocaleDateString('fa-IR')} ${now.toLocaleTimeString('fa-IR')}`;

    return {
      bankName,
      type,
      amount: amount || 0,
      balance,
      date: dateStr,
      rawText: text
    };
  },

  convertToTransaction(parsed: ParsedSmsResult, currentBalance: number = 0): BankTransaction {
    const isDeposit = parsed.type === 'واریز';
    const depositAmount = isDeposit ? parsed.amount : 0;
    const withdrawalAmount = !isDeposit ? parsed.amount : 0;
    const newBalance = parsed.balance !== undefined 
      ? parsed.balance 
      : (isDeposit ? currentBalance + parsed.amount : Math.max(0, currentBalance - parsed.amount));

    return {
      id: `sms-tx-${Date.now()}`,
      rowNumber: Math.floor(Math.random() * 9000) + 1000,
      date: parsed.date,
      shamsiYear: '1405',
      shamsiMonth: '08',
      description: `پیامک ${parsed.bankName}: ${parsed.type} مبلغ ${parsed.amount.toLocaleString('fa-IR')} ریال`,
      transactionType: parsed.type === 'خرید' ? 'خرید از فروشگاه' : (isDeposit ? 'دریافت از کارت' : 'انتقال به کارت'),
      deposit: depositAmount,
      withdrawal: withdrawalAmount,
      balance: newBalance,
      docNumber: `SMS${Date.now().toString().slice(-6)}`,
      categoryLabel: parsed.type === 'خرید' ? 'خرید فروشگاهی' : (isDeposit ? 'درآمد و واریزی' : 'انتقال و کارت به کارت')
    };
  }
};

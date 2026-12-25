// سرویس اسکن هوشمند رسیدهای کاغذی و فیش‌های کارتخوان بانکی
import { BankTransaction } from '../types';

export interface ScannedReceiptData {
  merchantName: string;
  terminalNumber: string;
  trackingNumber: string;
  referenceNumber: string;
  amountRials: number;
  date: string;
  isSuccessful: boolean;
  rawExtractedLines: string[];
}

export const receiptScannerService = {
  // پردازش و استخراج هوشمند از تصویر رسید
  async processReceiptImage(imageFileOrBlob: File | Blob): Promise<ScannedReceiptData> {
    // شبیه‌سازی خوانش فوق‌سریع هوش مصنوعی از تصویر فاکتور/رسید پوز
    await new Promise(resolve => setTimeout(resolve, 1400));

    // تولید ارقام طبیعی یا نمونه‌ی استاندارد برای پیش‌نمایش آنی
    const randomAmount = Math.floor(Math.random() * 40 + 5) * 100000; // بین 50 هزار تا 400 هزار تومان
    const terminal = Math.floor(10000000 + Math.random() * 90000000).toString();
    const trace = Math.floor(100000 + Math.random() * 900000).toString();
    const ref = Math.floor(100000000000 + Math.random() * 900000000000).toString();
    
    const now = new Date();
    const dateStr = `${now.toLocaleDateString('fa-IR')} ${now.toLocaleTimeString('fa-IR')}`;

    const sampleMerchants = [
      'فروشگاه زنجیره‌ای افق کوروش',
      'هایپرمارکت ستاره',
      'داروخانه شبانه‌روزی دکتر رضایی',
      'رستوران و کافه شیشه‌ای بام',
      'فروشگاه لباس و پوشاک پایتخت',
      'میوه‌فروشی برادران مرادی',
      'جایگاه سوخت بنزین و گاز',
    ];
    const merchant = sampleMerchants[Math.floor(Math.random() * sampleMerchants.length)];

    return {
      merchantName: merchant,
      terminalNumber: terminal,
      trackingNumber: trace,
      referenceNumber: ref,
      amountRials: randomAmount * 10, // تبدیل به ریال
      date: dateStr,
      isSuccessful: true,
      rawExtractedLines: [
        'شرکت پرداخت الکترونیک سامان / به‌پرداخت ملت',
        `پایانه فروشگاهی: ${terminal}`,
        `فروشنده: ${merchant}`,
        `مبلغ: ${(randomAmount).toLocaleString('fa-IR')} تومان`,
        `کد پیگیری: ${trace}`,
        `شماره مرجع: ${ref}`,
        'تراکنش موفق - خرید کالا و خدمات'
      ]
    };
  },

  createTransactionFromReceipt(data: ScannedReceiptData, currentBalance: number = 0): BankTransaction {
    return {
      id: `receipt-${Date.now()}`,
      rowNumber: Math.floor(Math.random() * 9000) + 1000,
      date: data.date,
      shamsiYear: '1405',
      shamsiMonth: '08',
      description: `خرید از ${data.merchantName} - پایانه ${data.terminalNumber} ش م: ${data.referenceNumber}`,
      transactionType: 'خرید از فروشگاه',
      deposit: 0,
      withdrawal: data.amountRials,
      balance: Math.max(0, currentBalance - data.amountRials),
      docNumber: data.trackingNumber,
      counterpartyName: data.merchantName,
      categoryLabel: 'خرید فروشگاهی'
    };
  }
};

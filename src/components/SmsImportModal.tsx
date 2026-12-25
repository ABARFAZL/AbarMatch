import React, { useState } from 'react';
import { smsParserService, ParsedSmsResult } from '../services/smsParser';
import { BankTransaction } from '../types';
import { X, MessageSquare, Clipboard, CheckCircle2, ArrowDownLeft, ArrowUpRight, ShoppingBag } from 'lucide-react';

interface SmsImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTransaction: (tx: BankTransaction) => void;
  currentBalance: number;
}

export const SmsImportModal: React.FC<SmsImportModalProps> = ({
  isOpen,
  onClose,
  onAddTransaction,
  currentBalance,
}) => {
  if (!isOpen) return null;

  const [smsText, setSmsText] = useState('');
  const [parsed, setParsed] = useState<ParsedSmsResult | null>(null);

  // نمونه‌های واقعی پیامک بانک‌های ایرانی برای تست سریع
  const sampleSmsList = [
    {
      label: 'بلوبانک - خرید',
      text: 'بلوبانک\nبرداشت از حساب: 611828005116946101\nمبلغ: 2,580,000 ریال\nبابت: خرید از پایانه آسان پرداخت\nموجودی: 4,102,000 ریال\n1405/08/10 13:13:48'
    },
    {
      label: 'بانک رسالت - واریز',
      text: 'بانک قرض‌الحسنه رسالت\nواریز به حساب: 1000115888820001\nمبلغ: 20,000,000 ریال\nاز: مهدیه حایری زاده انصاری\nمانده: 120,450,000 ریال\n1405/08/06'
    },
    {
      label: 'بانک ملت - انتقال پل',
      text: 'بانک ملت\nبرداشت پل\nمبلغ: 15,000,000 ریال\nبنام: نازنین زهراالسادات حسینی\nمانده: 33,079,940 ریال\n1405/08/01'
    }
  ];

  const handleParse = (text: string) => {
    setSmsText(text);
    const res = smsParserService.parseBankSms(text);
    setParsed(res);
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        handleParse(text);
      }
    } catch {
      // در صورت عدم دسترسی مرورگر به کلیپ‌بورد
    }
  };

  const handleConfirm = () => {
    if (!parsed) return;
    const tx = smsParserService.convertToTransaction(parsed, currentBalance);
    onAddTransaction(tx);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="glass-panel w-full max-w-md rounded-3xl p-5 border border-white/20 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        
        {/* هدر مدال */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">ثبت خودکار پیامک بانکی</h3>
              <p className="text-[11px] text-slate-400">تشخیص هوشمند واریز، برداشت و مانده حساب</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* جعبه متن پیامک */}
        <div className="space-y-3 text-xs">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-slate-300 font-medium">متن پیامک بانکی را اینجا قرار دهید:</label>
              <button
                type="button"
                onClick={handlePasteClipboard}
                className="flex items-center gap-1 text-[11px] text-purple-300 bg-purple-500/20 hover:bg-purple-500/30 px-2 py-0.5 rounded-lg border border-purple-500/30 font-semibold"
              >
                <Clipboard className="w-3 h-3" />
                خواندن از کلیپ‌بورد
              </button>
            </div>
            
            <textarea
              rows={4}
              placeholder="متن پیامک ارسالی از بانک (بلو، سامان، ملت، رسالت، ملی و...) را اینجا Paste کنید..."
              value={smsText}
              onChange={(e) => handleParse(e.target.value)}
              className="w-full bg-[#0a0f1d] border border-white/15 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-purple-400 text-xs leading-relaxed"
            />
          </div>

          {/* پیامک‌های تستی آماده برای لمس سریع */}
          <div>
            <span className="text-[10px] text-slate-400 block mb-1">یا یک نمونه تستی را لمس کنید:</span>
            <div className="flex flex-wrap gap-1.5">
              {sampleSmsList.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleParse(s.text)}
                  className="px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 text-[10px] transition-all"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* پیش‌نمایش هوشمند استخراج شده */}
          {parsed && (
            <div className="p-3.5 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 space-y-2.5 animate-fadeIn">
              <div className="flex items-center justify-between pb-2 border-b border-indigo-500/20">
                <span className="font-bold text-white text-xs">{parsed.bankName}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  parsed.type === 'واریز' 
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}>
                  {parsed.type}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-400 text-[10px] block">مبلغ تراکنش:</span>
                  <span className="font-extrabold text-amber-300 text-sm block">
                    {(Math.round(parsed.amount / 10)).toLocaleString('fa-IR')} تومان
                  </span>
                </div>
                {parsed.balance !== undefined && (
                  <div>
                    <span className="text-slate-400 text-[10px] block">مانده حساب جدید:</span>
                    <span className="font-bold text-sky-300 text-xs block">
                      {(Math.round(parsed.balance / 10)).toLocaleString('fa-IR')} تومان
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleConfirm}
                className="w-full mt-2 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>تایید و ذخیره در صورتحساب</span>
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

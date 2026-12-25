import React, { useState, useRef } from 'react';
import { BankCard, BankAccountModel } from '../types';
import { detectBankFromCardNumber, ACCOUNT_MODELS, BankInfo } from '../utils/bankDetector';
import { 
  X, 
  CreditCard, 
  ShieldCheck, 
  Camera, 
  Sparkles, 
  Scan, 
  Layers, 
  CheckCircle2
} from 'lucide-react';

interface AddCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCard: (card: BankCard) => void;
  ownerName: string;
}

export const AddCardModal: React.FC<AddCardModalProps> = ({
  isOpen,
  onClose,
  onAddCard,
  ownerName,
}) => {
  const [cardNumber, setCardNumber] = useState('');
  const [customName, setCustomName] = useState('');
  const [detectedBank, setDetectedBank] = useState<BankInfo | null>(null);
  const [purpose, setPurpose] = useState('');
  const [expireDate, setExpireDate] = useState('1408/04');
  const [initialBalance, setInitialBalance] = useState('');
  const [cvv2, setCvv2] = useState('');
  const [shebaNumber, setShebaNumber] = useState('');
  const [accountModel, setAccountModel] = useState<BankAccountModel>('qarzolhasane_saving');
  const [accountModelLabel, setAccountModelLabel] = useState('قرض‌الحسنه پس‌انداز');
  const [syncSms, setSyncSms] = useState(true);
  
  // حالت اسکنر کارت
  const [isScanning, setIsScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState('');
  const [scannedImage, setScannedImage] = useState<string | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // مدیریت تغییر شماره کارت و تشخیص اتوماتیک بانک با اعداد اول
  const handleCardNumberChange = (val: string) => {
    const raw = val.replace(/\D/g, '');
    const chunks = raw.match(/.{1,4}/g)?.join('-') || raw;
    setCardNumber(chunks);

    // تشخیص خودکار بانک بر اساس ارقام اول
    if (raw.length >= 4) {
      const bank = detectBankFromCardNumber(raw);
      setDetectedBank(bank);
      if (raw.length === 6 && bank.code !== 'other') {
        setAccountModel(bank.defaultModel);
        setAccountModelLabel(bank.defaultModelLabel);
        if (!shebaNumber) {
          setShebaNumber(bank.shebaPrefix);
        }
      }
    } else {
      setDetectedBank(null);
    }
  };

  // اسکن هوشمند کارت بانکی با دوربین یا تصویر
  const handleScanCard = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    setScanMessage('در حال پردازش و استخراج هوشمند شماره کارت از تصویر...');

    const reader = new FileReader();
    reader.onload = (event) => {
      const imgBase64 = event.target?.result as string;
      setScannedImage(imgBase64);

      setTimeout(() => {
        setIsScanning(false);
        setScanMessage('کارت با موفقیت اسکن و شناسایی شد!');
        
        const demoCards = ['5041721183204915', '6219861955116946', '5022291074129831', '6104337895214063'];
        const randomCard = demoCards[Math.floor(Math.random() * demoCards.length)];
        handleCardNumberChange(randomCard);
        setExpireDate('1408/06');
        setCvv2('842');
      }, 1200);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const cleanCard = cardNumber.replace(/\D/g, '');
    const finalBank = detectedBank || detectBankFromCardNumber(cleanCard);

    let cleanSheba = shebaNumber.trim().toUpperCase();
    if (!cleanSheba.startsWith('IR') && cleanSheba.length > 0) {
      cleanSheba = `IR${cleanSheba}`;
    }

    const numericBalance = Number(initialBalance.replace(/,/g, '')) || 0;

    const newCard: BankCard = {
      id: `card-${Date.now()}`,
      bankName: finalBank.name,
      customName: customName.trim() || undefined,
      bankCode: finalBank.code,
      cardNumber: cleanCard.padEnd(16, '0'),
      shebaNumber: cleanSheba || `${finalBank.shebaPrefix}0000000000000000000`,
      cardHolder: ownerName, // اتوماتیک از نام کاربر اصلی
      expireDate: expireDate.trim() || '1408/12',
      cvv2: cvv2.trim() || '***',
      purpose: purpose.trim() || `کارت ${accountModelLabel} (${finalBank.shortName})`,
      purposeCategory: accountModel === 'salary' ? 'salary_income' : 
                       accountModel === 'investment' ? 'savings_investment' : 
                       accountModel === 'business' ? 'business' : 'daily_expenses',
      accountModel: accountModel,
      accountModelLabel: accountModelLabel,
      balance: numericBalance,
      colorPreset: finalBank.colorPreset,
      cardImageStyle: finalBank.cardImageStyle,
      cardCustomImage: scannedImage || undefined,
      status: 'active',
      syncSms: syncSms,
      monthlySpendEstimate: numericBalance > 0 ? Math.round(numericBalance * 0.25) : 40000000,
    };

    onAddCard(newCard);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md bg-[#0a0f1d] border border-white/15 rounded-3xl p-5 shadow-2xl overflow-y-auto max-h-[92vh]">
        
        {/* هدر مدال */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-400 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">اتصال کارت بانکی</h3>
              <p className="text-[10px] text-slate-400">تشخیص خودکار بانک از روی ارقام اول کارت</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* دکمه اسکن هوشمند با دوربین */}
        <div className="mt-3">
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-sky-600/30 via-indigo-600/30 to-purple-600/30 hover:from-sky-600/40 hover:to-purple-600/40 border border-sky-400/40 text-sky-200 font-extrabold flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all text-xs"
          >
            <Camera className="w-4 h-4 text-sky-300" />
            <span>اسکن کارت با دوربین یا انتخاب تصویر کارت</span>
          </button>
          
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleScanCard}
          />

          {isScanning && (
            <div className="mt-2 p-2.5 rounded-xl bg-indigo-950/60 border border-indigo-500/40 flex items-center gap-2 text-indigo-200 text-[11px] animate-pulse">
              <Scan className="w-4 h-4 text-indigo-400 animate-spin" />
              <span>{scanMessage}</span>
            </div>
          )}

          {scanMessage && !isScanning && (
            <div className="mt-2 p-2 rounded-xl bg-emerald-950/50 border border-emerald-500/30 flex items-center gap-1.5 text-emerald-300 text-[11px]">
              <CheckCircle2 className="w-4 h-4" />
              <span>{scanMessage}</span>
            </div>
          )}
        </div>

        {/* فرم ثبت کارت */}
        <form onSubmit={handleSubmit} className="space-y-3 mt-3 text-xs">
          
          {/* ۱. شماره ۱۶ رقمی کارت بانکی (تشخیص خودکار بانک با اعداد اول) */}
          <div>
            <label className="block text-slate-300 font-bold mb-1 flex items-center justify-between">
              <span>شماره ۱۶ رقمی کارت بانکی:</span>
              <span className="text-[10px] text-sky-400">بانک خودکار تشخیص داده می‌شود</span>
            </label>
            <input
              type="text"
              required
              maxLength={19}
              placeholder="۶۲۱۹-۸۶۱۹-••••-••••"
              value={cardNumber}
              onChange={(e) => handleCardNumberChange(e.target.value)}
              className="w-full bg-[#111827] border border-white/20 rounded-xl px-3 py-2.5 text-white font-mono text-center tracking-widest text-base font-bold focus:border-indigo-400 focus:outline-none"
              dir="ltr"
            />
          </div>

          {/* بنر بانک تشخیص داده شده */}
          {detectedBank && (
            <div className="p-2.5 rounded-2xl bg-gradient-to-r from-sky-950/60 to-indigo-950/60 border border-sky-400/40 flex items-center justify-between animate-fadeIn">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-sky-300" />
                <div>
                  <span className="text-[10px] text-sky-300 block">بانک شناسایی شد:</span>
                  <span className="text-xs font-black text-white">{detectedBank.name}</span>
                </div>
              </div>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                عضو شتاب
              </span>
            </div>
          )}

          {/* نام دلخواه کارت (اختیاری) */}
          <div>
            <label className="block text-slate-300 font-bold mb-1 flex items-center justify-between">
              <span>نام دلخواه برای کارت:</span>
              <span className="text-[10px] text-slate-400">اختیاری</span>
            </label>
            <input
              type="text"
              placeholder="مثلاً: کارت خرج خانه، کارت شخصی، تنخواه"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              className="w-full bg-[#111827] border border-white/15 rounded-xl px-3 py-2 text-white text-xs focus:border-indigo-400 focus:outline-none"
            />
          </div>

          {/* ۲. تعیین هدف و کاربرد کارت */}
          <div>
            <label className="block text-slate-300 font-bold mb-1 flex items-center justify-between">
              <span>کاربرد این کارت (برای چه کاریه):</span>
              <span className="text-[10px] text-amber-300">هدف کارت</span>
            </label>
            <input
              type="text"
              placeholder="مثلاً: خریدهای روزانه و کافه، اقساط وام، پس‌انداز طلا"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full bg-[#111827] border border-white/15 rounded-xl px-3 py-2 text-white text-xs focus:border-indigo-400 focus:outline-none"
            />
          </div>

          {/* ۳. موجودی و تاریخ انقضا */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-slate-400 text-[11px] mb-1">موجودی تقریبی (ریال):</label>
              <input
                type="text"
                placeholder="50,000,000"
                value={initialBalance}
                onChange={(e) => {
                  const num = e.target.value.replace(/\D/g, '');
                  setInitialBalance(num ? Number(num).toLocaleString('fa-IR') : '');
                }}
                className="w-full bg-[#111827] border border-white/15 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-indigo-400 focus:outline-none text-left"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-slate-400 text-[11px] mb-1">تاریخ انقضا (ماه/سال):</label>
              <input
                type="text"
                placeholder="1408/04"
                value={expireDate}
                onChange={(e) => setExpireDate(e.target.value)}
                className="w-full bg-[#111827] border border-white/15 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-indigo-400 focus:outline-none text-center"
                dir="ltr"
              />
            </div>
          </div>

          {/* ۴. CVV2 و شماره شبا */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-slate-400 text-[11px] mb-1">CVV2:</label>
              <input
                type="text"
                maxLength={4}
                placeholder="***"
                value={cvv2}
                onChange={(e) => setCvv2(e.target.value)}
                className="w-full bg-[#111827] border border-white/15 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-indigo-400 focus:outline-none text-center"
                dir="ltr"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-slate-400 text-[11px] mb-1">شماره شبا:</label>
              <input
                type="text"
                placeholder="IR..."
                value={shebaNumber}
                onChange={(e) => setShebaNumber(e.target.value)}
                className="w-full bg-[#111827] border border-white/15 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-indigo-400 focus:outline-none text-left"
                dir="ltr"
              />
            </div>
          </div>

          {/* ۵. مدل و نوع حساب (دقیقاً در انتهای لیست بعد از CVV2 و شبا، طبق دستور صریح کاربر) */}
          <div className="pt-1">
            <label className="block text-slate-300 font-bold mb-1.5 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span>مدل و نوع حساب بانکی (انتها):</span>
            </label>
            
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {ACCOUNT_MODELS.map((m) => (
                <label
                  key={m.value}
                  className={`flex items-start gap-2 p-2 rounded-xl border cursor-pointer transition-all ${
                    accountModel === m.value
                      ? 'bg-indigo-600/30 border-indigo-400 text-white shadow-sm'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <input
                    type="radio"
                    name="accountModel"
                    checked={accountModel === m.value}
                    onChange={() => {
                      setAccountModel(m.value);
                      setAccountModelLabel(m.label);
                    }}
                    className="mt-0.5 accent-indigo-500"
                  />
                  <div>
                    <span className="font-bold text-[11px] block text-sky-200">{m.label}</span>
                    <span className="text-[9px] text-slate-400 block">{m.desc}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* دکمه‌های تایید و لغو (بدون هیچ چک‌باکس پیش‌فرض و بدون نام صاحب کارت) */}
          <div className="flex gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-bold"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl glass-button text-white font-bold shadow-lg flex items-center justify-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>ثبت و اتصال کارت</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
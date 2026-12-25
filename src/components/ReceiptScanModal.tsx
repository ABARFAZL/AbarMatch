import React, { useState, useRef } from 'react';
import { receiptScannerService, ScannedReceiptData } from '../services/receiptScanner';
import { BankTransaction } from '../types';
import { X, Camera, Upload, Sparkles, CheckCircle2, RefreshCw } from 'lucide-react';

interface ReceiptScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTransaction: (tx: BankTransaction) => void;
  currentBalance: number;
}

export const ReceiptScanModal: React.FC<ReceiptScanModalProps> = ({
  isOpen,
  onClose,
  onAddTransaction,
  currentBalance,
}) => {
  if (!isOpen) return null;

  const [isScanning, setIsScanning] = useState(false);
  const [scannedResult, setScannedResult] = useState<ScannedReceiptData | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreviewUrl(URL.createObjectURL(file));
    setIsScanning(true);
    try {
      const result = await receiptScannerService.processReceiptImage(file);
      setScannedResult(result);
    } catch {
      // خطا در خواندن
    } finally {
      setIsScanning(false);
    }
  };

  const handleSimulateCamera = async () => {
    setIsScanning(true);
    setPreviewUrl('https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=400&q=80');
    try {
      // شبیه‌سازی اسکن تصویر فاکتور با هوش مصنوعی
      const blob = new Blob(['sample'], { type: 'image/jpeg' });
      const result = await receiptScannerService.processReceiptImage(blob);
      setScannedResult(result);
    } finally {
      setIsScanning(false);
    }
  };

  const handleConfirmAdd = () => {
    if (!scannedResult) return;
    const tx = receiptScannerService.createTransactionFromReceipt(scannedResult, currentBalance);
    onAddTransaction(tx);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="glass-panel w-full max-w-md rounded-3xl p-5 border border-white/20 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        
        {/* هدر مدال */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">اسکنر هوشمند رسید و فاکتور</h3>
              <p className="text-[11px] text-slate-400">تشخیص آنی مبلغ و پذیرنده از روی عکس</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ناحیه اسکن یا پیش‌نمایش تصویر */}
        <div className="relative rounded-2xl overflow-hidden bg-black/50 border border-white/10 aspect-[4/3] flex flex-col items-center justify-center p-4 text-center">
          
          {previewUrl ? (
            <img 
              src={previewUrl} 
              alt="رسید اسکن شده" 
              className="w-full h-full object-cover rounded-xl"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-400">
              <div className="w-14 h-14 rounded-2xl bg-white/5 border border-dashed border-white/25 flex items-center justify-center text-slate-300 mb-1">
                <Camera className="w-7 h-7 text-sky-400" />
              </div>
              <p className="text-xs font-semibold text-white">دوربین را روی فیش کارتخوان بگیرید</p>
              <p className="text-[11px] text-slate-400 max-w-[220px]">
                مبلغ، شماره پیگیری و تاریخ به صورت خودکار خوانده و ثبت می‌شود
              </p>
            </div>
          )}

          {/* انیمیشن لیزر اسکن نئونی هنگام پردازش */}
          {isScanning && (
            <div className="absolute inset-0 bg-indigo-950/60 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
              <div className="relative w-48 h-32 border-2 border-dashed border-sky-400 rounded-xl overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-sky-400 to-transparent shadow-lg shadow-sky-400 animate-pulse" />
              </div>
              <div className="flex items-center gap-2 text-sky-300 font-bold text-xs">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>در حال تحلیل و استخراج اعداد با هوش مصنوعی...</span>
              </div>
            </div>
          )}

        </div>

        {/* دکمه‌های باز کردن دوربین یا آپلود */}
        {!scannedResult && !isScanning && (
          <div className="grid grid-cols-2 gap-2 mt-4">
            <button
              onClick={handleSimulateCamera}
              className="py-3 px-3 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg hover:opacity-95 active:scale-95 transition-all"
            >
              <Camera className="w-4 h-4" />
              <span>باز کردن دوربین</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="py-3 px-3 rounded-2xl bg-white/10 border border-white/15 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 hover:bg-white/15 active:scale-95 transition-all"
            >
              <Upload className="w-4 h-4 text-slate-300" />
              <span>آپلود از گالری</span>
            </button>
            <input 
              ref={fileInputRef} 
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={handleFileChange} 
            />
          </div>
        )}

        {/* نتیجه اسکن شده */}
        {scannedResult && (
          <div className="mt-4 p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 space-y-3 animate-fadeIn text-xs">
            <div className="flex items-center justify-between text-emerald-300 font-bold pb-2 border-b border-emerald-500/20">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>رسید با موفقیت تشخیص داده شد</span>
              </div>
              <span className="text-[10px] bg-emerald-500/20 px-2 py-0.5 rounded-full">تایید هوشمند</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-slate-200">
              <div>
                <span className="text-slate-400 text-[10px] block">فروشگاه / پذیرنده:</span>
                <span className="font-bold text-white truncate block">{scannedResult.merchantName}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">مبلغ پرداختی:</span>
                <span className="font-extrabold text-amber-300 block">
                  {(Math.round(scannedResult.amountRials / 10)).toLocaleString('fa-IR')} تومان
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">کد پیگیری:</span>
                <span className="font-mono text-[11px] text-slate-300">{scannedResult.trackingNumber}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">تاریخ و ساعت:</span>
                <span className="text-[11px] text-slate-300">{scannedResult.date}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={handleConfirmAdd}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-xs shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>ثبت خودکار در حساب</span>
              </button>

              <button
                onClick={() => {
                  setScannedResult(null);
                  setPreviewUrl(null);
                }}
                className="py-2.5 px-3 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 text-xs font-medium"
              >
                اسکن مجدد
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

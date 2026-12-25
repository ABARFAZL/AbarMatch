import React, { useRef } from 'react';
import { Camera, MessageSquare, FileSpreadsheet, Download, Upload, Shield, RefreshCw, ExternalLink, Sparkles } from 'lucide-react';
import { storageService } from '../services/storage';

interface ToolsTabProps {
  onOpenReceiptScan: () => void;
  onOpenSmsImport: () => void;
  onOpenCoach: () => void;
  onOpenVercelGuide: () => void;
  onRefreshData: () => void;
}

export const ToolsTab: React.FC<ToolsTabProps> = ({
  onOpenReceiptScan,
  onOpenSmsImport,
  onOpenCoach,
  onOpenVercelGuide,
  onRefreshData,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // دانلود نسخه پشتیبان کل دیتابیس
  const handleDownloadBackup = () => {
    const backup = storageService.exportAllData();
    const blob = new Blob([backup], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `abarul_wealth_backup_${Date.now()}.json`;
    link.click();
  };

  // بازیابی نسخه پشتیبان
  const handleRestoreBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = storageService.importBackupData(content);
        if (success) {
          alert('اطلاعات با موفقیت بازیابی شد.');
          onRefreshData();
        } else {
          alert('فرمت فایل پشتیبان نامعتبر است.');
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4 text-xs">
      
      {/* هدر ابزارهای هوشمند */}
      <div className="glass-panel rounded-3xl p-4 border-indigo-500/20 bg-indigo-950/20">
        <h3 className="text-sm font-bold text-white mb-1">مرکز ابزارهای هوشمند ابارول</h3>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          ورود سریع داده با اسکن دوربین، پیامک‌های بانکی، اکسل و پشتیبان‌گیری ابری
        </p>
      </div>

      {/* دو ابزار ورودی سریع */}
      <div className="grid grid-cols-2 gap-2.5">
        
        {/* اسکن رسید با دوربین */}
        <button
          onClick={onOpenReceiptScan}
          className="glass-panel glass-panel-interactive rounded-2xl p-4 text-right border-sky-500/20 hover:border-sky-500/40 space-y-2 flex flex-col justify-between"
        >
          <div className="w-10 h-10 rounded-2xl bg-sky-500/20 border border-sky-500/30 flex items-center justify-center text-sky-400">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-white block">دوربین و اسکن فیش</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">خواندن خودکار فاکتور پوز</span>
          </div>
        </button>

        {/* پیامک بانکی */}
        <button
          onClick={onOpenSmsImport}
          className="glass-panel glass-panel-interactive rounded-2xl p-4 text-right border-purple-500/20 hover:border-purple-500/40 space-y-2 flex flex-col justify-between"
        >
          <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-white block">پیامک بانکی</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">چسباندن و ثبت خودکار SMS</span>
          </div>
        </button>

      </div>

      {/* ابزارهای تکمیلی و آموزش */}
      <div className="glass-panel rounded-3xl p-4 border-white/10 space-y-3">
        <span className="text-xs font-bold text-white block">سایر امکانات و خروجی‌ها:</span>

        {/* آموزش و کوچ مالی */}
        <button
          onClick={onOpenCoach}
          className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-indigo-500/15 border border-amber-500/30 hover:border-amber-400/50 flex items-center justify-between text-right transition-all group shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-amber-200 block text-xs">کوچ و دستیار هوش مالی</span>
                <span className="px-1.5 py-0.2 rounded-md bg-amber-400/20 text-amber-300 text-[9px] font-bold">۳۰ ابزار</span>
              </div>
              <span className="text-[10px] text-slate-300 block">شبیه‌ساز طلا، ردیاب نشت پول، قانون ۵۰/۳۰/۲۰ و چالش‌ها</span>
            </div>
          </div>
          <span className="text-xs text-amber-300 font-extrabold bg-amber-500/20 px-2.5 py-1 rounded-xl border border-amber-400/30">ورود</span>
        </button>

        {/* راهنمای استقرار در Vercel و Git */}
        <button
          onClick={onOpenVercelGuide}
          className="w-full p-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 flex items-center justify-between text-right transition-all"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
              <ExternalLink className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-slate-200 block text-xs">اتصال به گیت و انتشار روی Vercel</span>
              <span className="text-[10px] text-slate-400 block">آماده‌سازی برای میزبانی وب و PWA</span>
            </div>
          </div>
          <span className="text-[11px] text-sky-400 font-semibold">راهنما</span>
        </button>

        {/* پشتیبان‌گیری و بازیابی */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
          <button
            onClick={handleDownloadBackup}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-semibold text-center flex items-center justify-center gap-1.5 transition-all"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>دانلود فایل پشتیبان</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-semibold text-center flex items-center justify-center gap-1.5 transition-all"
          >
            <Upload className="w-3.5 h-3.5 text-indigo-400" />
            <span>بازیابی پشتیبان</span>
          </button>
          <input 
            ref={fileInputRef} 
            type="file" 
            accept=".json" 
            className="hidden" 
            onChange={handleRestoreBackup} 
          />
        </div>

      </div>

      {/* کارت امنیت و حریم خصوصی آفلاین */}
      <div className="p-3.5 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 flex items-start gap-2.5 text-[11px] text-emerald-200 leading-relaxed">
        <Shield className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-white block mb-0.5">امنیت ۱۰۰٪ آفلاین و محلی:</span>
          اطلاعات مالی، حساب‌های بانکی و دارایی‌های شما به طور کامل روی حافظه خصوصی همین گوشی/مرورگر ذخیره شده و هیچ داده‌ای به هیچ سرور خارجی منتقل نمی‌شود.
        </div>
      </div>

    </div>
  );
};

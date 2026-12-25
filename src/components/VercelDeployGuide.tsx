import React from 'react';
import { X, ExternalLink, GitBranch, CloudUpload, Terminal, CheckCircle2 } from 'lucide-react';

interface VercelDeployGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VercelDeployGuide: React.FC<VercelDeployGuideProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="glass-panel w-full max-w-md rounded-3xl p-5 border border-white/20 shadow-2xl relative max-h-[90vh] overflow-y-auto text-xs">
        
        {/* هدر */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
              <CloudUpload className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">اتصال به گیت و استقرار روی Vercel</h3>
              <p className="text-[11px] text-slate-400">راهنمای آماده‌سازی ۳ مرحله‌ای برای اجرای آنلاین</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3.5 leading-relaxed text-slate-300">
          
          <div className="p-3.5 rounded-2xl bg-sky-950/30 border border-sky-500/20 space-y-2">
            <span className="font-bold text-sky-300 flex items-center gap-1.5">
              <GitBranch className="w-4 h-4" />
              مرحله اول: ارسال پروژه به گیت‌هاب (GitHub)
            </span>
            <p className="text-[11px] text-slate-300">
              این پوشه با تمام فایل‌های پیکربندی و <code className="text-sky-300 bg-black/40 px-1 py-0.5 rounded">vercel.json</code> آماده است. کافیست در ترمینال دستورات زیر را اجرا کنید:
            </p>
            <div className="bg-black/60 p-2.5 rounded-xl font-mono text-[11px] text-slate-200 dir-ltr text-left overflow-x-auto">
              git init<br/>
              git add .<br/>
              git commit -m "feat: initial abarul wealth dashboard"<br/>
              git remote add origin https://github.com/YourUsername/modir-mali.git<br/>
              git push -u origin main
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 space-y-2">
            <span className="font-bold text-indigo-300 flex items-center gap-1.5">
              <CloudUpload className="w-4 h-4" />
              مرحله دوم: اتصال ریپازیتوری در Vercel
            </span>
            <p className="text-[11px] text-slate-300">
              وارد سایت <strong className="text-white">vercel.com</strong> شوید، دکمه <strong className="text-white">Add New Project</strong> را بزنید، پروژه <code className="text-indigo-300">modir-mali</code> را انتخاب کنید و دکمه <strong className="text-white">Deploy</strong> را بزنید.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/20 space-y-1.5">
            <span className="font-bold text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              مرحله سوم: نصب به صورت PWA روی موبایل
            </span>
            <p className="text-[11px] text-slate-300">
              پس از دریافت لینک Vercel، آن را در مرورگر Safari آیفون یا Chrome اندروید باز کنید و گزینه <strong className="text-white">Add to Home Screen (افزودن به صفحه اصلی)</strong> را لمس کنید تا مانند یک برنامه نیتیو نصب شود.
            </p>
          </div>

        </div>

        <div className="pt-3">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold"
          >
            متوجه شدم
          </button>
        </div>

      </div>
    </div>
  );
};

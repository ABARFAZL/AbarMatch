import React, { useState } from 'react';
import { UserAccount } from '../types';
import { X, User, Fingerprint, ShieldCheck, Phone, CheckCircle2, KeyRound } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount;
  onSaveUser: (updated: UserAccount) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  onSaveUser,
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [sheba, setSheba] = useState(user.sheba);
  const [branchCity, setBranchCity] = useState(user.branchCity);
  const [isBiometric, setIsBiometric] = useState(user.isBiometricActive);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserAccount = {
      ...user,
      name: name.trim(),
      phone: phone.trim(),
      sheba: sheba.trim(),
      branchCity: branchCity.trim(),
      isBiometricActive: isBiometric,
      isAuthenticated: true,
    };
    onSaveUser(updated);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="glass-panel w-full max-w-md rounded-3xl p-5 border border-white/20 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        
        {/* هدر مدال */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-400 via-indigo-500 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/30 flex items-center justify-center">
              <div className="w-full h-full bg-[#0a0f1d] rounded-[14px] flex items-center justify-center">
                <User className="w-5 h-5 text-sky-400" />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">پروفایل و حساب ابارول</h3>
              <p className="text-[11px] text-slate-400">شناسه هویت امن در اکوسیستم ابارول</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isSuccess ? (
          <div className="py-8 text-center space-y-2 animate-fadeIn">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h4 className="text-sm font-bold text-white">اطلاعات کاربری با موفقیت ثبت شد</h4>
            <p className="text-xs text-slate-400">حساب کاربری شما به‌روز شد.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            
            {/* نام صاحب حساب */}
            <div>
              <label className="block text-slate-300 font-medium mb-1">نام و نام خانوادگی صاحب حساب:</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#0a0f1d] border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-400 text-xs font-semibold"
              />
            </div>

            {/* شماره موبایل */}
            <div>
              <label className="block text-slate-300 font-medium mb-1">شماره تلفن همراه:</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#0a0f1d] border border-white/15 rounded-xl pr-9 pl-3 py-2 text-white focus:outline-none focus:border-indigo-400 text-xs font-mono"
                />
              </div>
            </div>

            {/* شماره شبا */}
            <div>
              <label className="block text-slate-300 font-medium mb-1">شماره شبا بانکی:</label>
              <input
                type="text"
                value={sheba}
                onChange={(e) => setSheba(e.target.value)}
                className="w-full bg-[#0a0f1d] border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-400 text-xs font-mono tracking-wider text-left"
                dir="ltr"
              />
            </div>

            {/* شهر شعبه */}
            <div>
              <label className="block text-slate-300 font-medium mb-1">شهر محل افتتاح حساب:</label>
              <input
                type="text"
                value={branchCity}
                onChange={(e) => setBranchCity(e.target.value)}
                className="w-full bg-[#0a0f1d] border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-400 text-xs"
              />
            </div>

            {/* احراز هویت بیومتریک و اثرانگشت */}
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Fingerprint className="w-5 h-5 text-sky-400" />
                <div>
                  <span className="font-bold text-white text-xs block">قفل بیومتریک و اثرانگشت</span>
                  <span className="text-[10px] text-slate-400 block">ورود سریع با سنسور امنیتی گوشی</span>
                </div>
              </div>

              <input
                type="checkbox"
                checked={isBiometric}
                onChange={(e) => setIsBiometric(e.target.checked)}
                className="w-4 h-4 accent-indigo-500 rounded cursor-pointer"
              />
            </div>

            {/* دکمه ذخیره */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 rounded-2xl glass-button text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>ذخیره تنظیمات حساب ابارول</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};

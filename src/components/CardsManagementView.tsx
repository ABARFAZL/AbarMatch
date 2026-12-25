import React, { useState } from 'react';
import { BankCard } from '../types';
import { BankCardPhysicalView } from './BankCardPhysicalView';
import { AddCardModal } from './AddCardModal';
import { 
  ArrowRight, 
  CreditCard, 
  Plus, 
  Wallet
} from 'lucide-react';

interface CardsManagementViewProps {
  cards: BankCard[];
  onBack: () => void;
  onAddCard: (card: BankCard) => void;
  onSetDefault?: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdateCardImage: (cardId: string, imageBase64: string) => void;
  onRenameCard?: (cardId: string, newName: string) => void;
  ownerName: string;
}

export const CardsManagementView: React.FC<CardsManagementViewProps> = ({
  cards,
  onBack,
  onAddCard,
  onDelete,
  onUpdateCardImage,
  onRenameCard,
  ownerName,
}) => {
  const [isAddCardOpen, setIsAddCardOpen] = useState(false);

  // مجموع کل موجودی
  const totalRial = cards.reduce((sum, c) => sum + (c.balance || 0), 0);
  const totalTooman = Math.floor(totalRial / 10);

  return (
    <div className="space-y-3 animate-fadeIn pb-16 text-xs select-none">
      
      {/* نوار بالا: بازگشت + مجموع موجودی فشرده + دکمه افزودن کارت */}
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <button
          onClick={onBack}
          aria-label="بازگشت"
          className="w-8 h-8 rounded-full bg-white/5 border border-white/10 hover:bg-white/15 text-slate-300 hover:text-white flex items-center justify-center transition-all active:scale-90 shadow-sm"
        >
          <ArrowRight className="w-4 h-4 stroke-[2.2]" />
        </button>

        <button
          onClick={() => setIsAddCardOpen(true)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl glass-button text-white font-black text-xs shadow-md active:scale-95 transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>افزودن کارت</span>
        </button>
      </div>

      {/* نوار فشرده و تک‌خطی مجموع نقدینگی و تعداد کارت‌ها (بدون اشغال فضای عمودی) */}
      <div className="glass-panel rounded-2xl px-4 py-2.5 border-sky-500/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-cyan-400 to-indigo-600 flex items-center justify-center text-white shadow">
            <Wallet className="w-3.5 h-3.5" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[10px] text-slate-400">مجموع نقدینگی:</span>
            <span className="text-base font-black font-mono text-emerald-400">
              {totalTooman.toLocaleString('fa-IR')}
            </span>
            <span className="text-[10px] text-slate-300 font-bold">تومان</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 font-bold border border-sky-500/30 font-mono">
            {cards.length} کارت
          </span>
        </div>
      </div>

      {/* لیست کارت‌ها به صورت کامپکت و فشرده (همه در دیدرس بدون نیاز به اسکرول طولانی) */}
      <div className="space-y-2.5">
        {cards.map((card) => (
          <BankCardPhysicalView
            key={card.id}
            card={card}
            onDelete={onDelete}
            onUpdateCardImage={onUpdateCardImage}
            onRenameCard={onRenameCard}
          />
        ))}

        {cards.length === 0 && (
          <div className="glass-panel rounded-2xl p-6 text-center border-dashed border-white/20">
            <CreditCard className="w-10 h-10 text-slate-500 mx-auto mb-2 opacity-60" />
            <p className="text-slate-300 font-bold text-xs">هیچ کارتی متصل نیست</p>
            <button
              onClick={() => setIsAddCardOpen(true)}
              className="mt-3 px-4 py-2 rounded-xl glass-button text-white font-bold text-xs"
            >
              افزودن و اسکن کارت
            </button>
          </div>
        )}
      </div>

      {/* مدال افزودن کارت با اسکن دوربین و تشخیص خودکار بانک */}
      <AddCardModal
        isOpen={isAddCardOpen}
        onClose={() => setIsAddCardOpen(false)}
        onAddCard={onAddCard}
        ownerName={ownerName}
      />

    </div>
  );
};
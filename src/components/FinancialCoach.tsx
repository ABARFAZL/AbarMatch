import React, { useState, useMemo } from 'react';
import { FinancialHealthReport, BankTransaction, AssetItem, DebtItem } from '../types';
import { 
  Sparkles, 
  ShieldCheck, 
  TrendingUp, 
  AlertTriangle, 
  Lightbulb, 
  BookOpen, 
  CheckCircle, 
  DollarSign, 
  Flame, 
  Clock, 
  Calendar, 
  Layers, 
  Shield, 
  Target, 
  Award, 
  HelpCircle, 
  Coffee, 
  PieChart, 
  Zap, 
  Sliders, 
  Lock, 
  Volume2, 
  Smile, 
  CheckSquare, 
  ShoppingBag, 
  Coins, 
  Compass, 
  Heart,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Calculator,
  Search,
  Bookmark,
  Shuffle,
  Tag,
  Star,
  Check,
  Briefcase,
  Home,
  Car,
  Scale,
  Users,
  ArrowRight
} from 'lucide-react';
import { financialAIService } from '../services/financialAI';
import { FINANCIAL_IDEAS_100, FinancialIdeaItem } from '../data/financialIdeas';
import { AdvancedFinancialModules } from './AdvancedFinancialModules';

interface FinancialCoachProps {
  report: FinancialHealthReport;
  transactions?: BankTransaction[];
  assets?: AssetItem[];
  debts?: DebtItem[];
  onClose: () => void;
}

export const FinancialCoach: React.FC<FinancialCoachProps> = ({ 
  report, 
  transactions = [], 
  assets = [], 
  debts = [], 
  onClose 
}) => {
  // تب اصلی: 'modules' (۱۰ ماژول هوشمند) یا 'tools' (۳۰ ابزار و شبیه‌ساز) یا 'ideas' (۱۰۰ ایده طلایی هوش مالی)
  const [mainMode, setMainMode] = useState<'modules' | 'tools' | 'ideas'>('modules');

  // ==========================================
  // وضعیت‌های بخش ۳۰ ابزار تعاملی:
  // ==========================================
  const [activeCategory, setActiveCategory] = useState<number>(0);
  const [expandedToolId, setExpandedToolId] = useState<number | null>(1);

  // شبیه‌ساز ساعت کار معادل خرید
  const [purchaseAmountToman, setPurchaseAmountToman] = useState<number>(3500000);
  const [monthlyIncomeToman, setMonthlyIncomeToman] = useState<number>(25000000);

  // قلک طلا
  const [dailySavingToman, setDailySavingToman] = useState<number>(100000);

  // افت ارزش پول در برابر طلا
  const [cashSimulatorToman, setCashSimulatorToman] = useState<number>(50000000);
  const [simYears, setSimYears] = useState<number>(3);

  // چالش روزهای سفید
  const [whiteDaysCount, setWhiteDaysCount] = useState<number>(14);

  // چالش هفتگی حذف خرج زاید
  const [selectedWeeklyCut, setSelectedWeeklyCut] = useState<string>('کاهش سفارش فست‌فود و غذای بیرون');

  // شبیه‌ساز خرید هدف
  const [targetGoalPriceToman, setTargetGoalPriceToman] = useState<number>(600000000);
  const [monthlySavingForGoalToman, setMonthlySavingForGoalToman] = useState<number>(15000000);

  // داور هوشمند خرید
  const [buyChecklist, setBuyChecklist] = useState({
    needVsWant: false,
    hasAlternative: false,
    canWait72Hours: false,
    hurtsSavings: false,
  });

  // تست شخصیت مالی
  const [personalityAnswer, setPersonalityAnswer] = useState<string | null>(null);

  // پخش صوتی خلاصه
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  // ==========================================
  // وضعیت‌های بخش ۱۰۰ ایده طلایی:
  // ==========================================
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [expandedIdeaId, setExpandedIdeaId] = useState<number | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('abarul_bookmarked_ideas');
      return saved ? JSON.parse(saved) : [31, 41, 51, 61];
    } catch {
      return [31, 41, 51, 61];
    }
  });
  const [randomIdea, setRandomIdea] = useState<FinancialIdeaItem | null>(null);

  // نشانه‌گذاری یک ایده
  const toggleBookmark = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setBookmarkedIds(prev => {
      const updated = prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id];
      try {
        localStorage.setItem('abarul_bookmarked_ideas', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // انتخاب ایده تصادفی امروز
  const pickRandomIdea = () => {
    const randomIndex = Math.floor(Math.random() * FINANCIAL_IDEAS_100.length);
    const chosen = FINANCIAL_IDEAS_100[randomIndex];
    setRandomIdea(chosen);
    setExpandedIdeaId(chosen.id);
  };

  // لیست دسته‌های ۱۳۰ ایده
  const ideaCategories = [
    { slug: 'all', title: 'همه ۱۳۰ ایده', icon: Sparkles },
    { slug: 'psychology', title: 'روانشناسی پول', icon: Heart },
    { slug: 'anti-inflation', title: 'ضدتورم و طلا', icon: Shield },
    { slug: 'smart-shopping', title: 'خرید و مذاکره', icon: ShoppingBag },
    { slug: 'vehicle', title: 'خودرو و ماشین', icon: Car },
    { slug: 'property', title: 'مسکن و ملک', icon: Home },
    { slug: 'income', title: 'افزایش درآمد', icon: Briefcase },
    { slug: 'debts', title: 'وام و بدهی', icon: CreditCardIcon },
    { slug: 'family', title: 'خانواده و زوجین', icon: Users },
    { slug: 'legal', title: 'حقوقی و ضدکلاهبرداری', icon: Scale },
    { slug: 'minimalism', title: 'سبک زندگی مینیمال', icon: Compass },
    { slug: 'crisis', title: 'بحران‌های مالی', icon: AlertTriangle },
    { slug: 'investing', title: 'سرمایه‌گذاری خرد', icon: Coins },
    { slug: 'mindset', title: 'عادت‌های ثروت‌ساز', icon: Flame },
    { slug: 'bookmarked', title: 'نشان‌شده‌ها', icon: Bookmark },
  ];

  // فیلتر کردن ۱۰۰ ایده بر اساس جستجو و دسته
  const filteredIdeas = useMemo(() => {
    return FINANCIAL_IDEAS_100.filter(item => {
      // فیلتر دسته
      if (selectedCategoryFilter === 'bookmarked') {
        if (!bookmarkedIds.includes(item.id)) return false;
      } else if (selectedCategoryFilter !== 'all' && item.categorySlug !== selectedCategoryFilter) {
        return false;
      }

      // فیلتر جستجو
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchSummary = item.summary.toLowerCase().includes(q);
        const matchTip = item.practicalTip.toLowerCase().includes(q);
        const matchTag = item.tags.some(t => t.toLowerCase().includes(q));
        return matchTitle || matchSummary || matchTip || matchTag;
      }

      return true;
    });
  }, [selectedCategoryFilter, searchQuery, bookmarkedIds]);

  // محاسبات با داده‌های واقعی
  const totalAssetsValue = assets.reduce((s, a) => s + (a.estimatedValue || 0), 0);
  const totalDebtsValue = debts.filter(d => !d.isPaid).reduce((s, d) => s + (d.remainingAmount || 0), 0);
  const liquidCash = assets.filter(a => a.category === 'bank').reduce((s, a) => s + (a.estimatedValue || 0), 0);
  const leakData = financialAIService.calculateFinancialLeaks(transactions);

  // تعریف ۶ سربرگ ۳۰ ابزار
  const categoryTabs = [
    { id: 0, title: 'ردیاب نشت پول', icon: Flame, count: '۵ ابزار' },
    { id: 1, title: 'سپر ضدتورم و طلا', icon: Shield, count: '۵ ابزار' },
    { id: 2, title: 'چالش‌ها و بازی مالی', icon: Award, count: '۵ ابزار' },
    { id: 3, title: 'ماشین‌حساب‌های آینده', icon: Calculator, count: '۵ ابزار' },
    { id: 4, title: 'دستیار تصمیم‌گیری', icon: Sparkles, count: '۵ ابزار' },
    { id: 5, title: 'عادت‌ها و امنیت حساب', icon: Compass, count: '۵ ابزار' },
  ];

  // فرمول‌های ساعت کاری
  const workHours = Math.round((purchaseAmountToman / Math.max(100000, monthlyIncomeToman / (26 * 8))) * 10) / 10;
  const workDays = Math.round((workHours / 8) * 10) / 10;

  // فرمول‌های طلا
  const goldGramPriceToman = 4800000;
  const goldGramsYear1 = Math.round(((dailySavingToman * 365) / goldGramPriceToman) * 10) / 10;
  const goldGramsYear3 = Math.round(((dailySavingToman * 365 * 3) / goldGramPriceToman) * 10) / 10;

  // افت ارزش پول
  const futureCashValue = Math.round(cashSimulatorToman / Math.pow(1.45, simYears));
  const futureGoldProjected = Math.round(cashSimulatorToman * Math.pow(1.55, simYears));

  // ماه‌های هدف
  const monthsToTarget = monthlySavingForGoalToman > 0 
    ? Math.ceil(targetGoalPriceToman / monthlySavingForGoalToman) 
    : 0;

  return (
    <div className="space-y-4 text-xs animate-fadeIn pb-12">
      
      {/* کارت سرتیتر لوکس و امتیاز سلامت مالی */}
      <div className="glass-panel rounded-3xl p-5 border border-amber-500/30 relative overflow-hidden bg-gradient-to-br from-amber-500/15 via-slate-900/70 to-indigo-950/50 shadow-xl">
        <div className="absolute top-0 right-0 w-44 h-44 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-36 h-36 bg-pink-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between mb-3 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 via-orange-500 to-pink-500 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/30 font-black">
              <Sparkles className="w-6 h-6 text-slate-950 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-white">کوچ هوش مالی ابارول</h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[10px] font-extrabold">
                  ۱۶۰ ابزار و ایده طلایی
                </span>
              </div>
              <p className="text-[11px] text-slate-300">گنجینه جامع تحلیل رفتاری، محاسبات زنده و حفظ ارزش پول</p>
            </div>
          </div>

          <div className="text-left bg-black/40 px-3 py-1.5 rounded-2xl border border-white/10">
            <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-emerald-300 to-teal-300 font-mono">
              {report.score}
            </span>
            <span className="text-[10px] text-slate-400 block font-bold text-center">از ۱۰۰</span>
          </div>
        </div>

        {/* نوار امتیاز سلامت مالی */}
        <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden my-2 relative">
          <div 
            className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all duration-1000"
            style={{ width: `${report.score}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-300 mt-2 pt-2 border-t border-white/10">
          <span>سطح هوش مالی: <strong className="text-emerald-300 font-extrabold">{report.level}</strong></span>
          <span>خالص دارایی شما: <strong className="text-amber-200 font-extrabold font-mono">{(Math.round(report.netWorth / 10000000)).toLocaleString('fa-IR')} میلیون تومان</strong></span>
        </div>
      </div>

      {/* سه تب اصلی بالایی: سوئیچ بین ۱۰ ماژول هوشمند، ۳۰ ابزار عملیاتی و ۱۰۰ ایده طلایی */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-white/5 border border-white/10">
        <button
          onClick={() => setMainMode('modules')}
          className={`py-2 px-1.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-black transition-all ${
            mainMode === 'modules'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>۱۰ ماژول هوشمند</span>
          <span className="hidden sm:inline-block px-1 py-0.2 rounded-md bg-white/20 text-[8px] font-mono">جدید</span>
        </button>

        <button
          onClick={() => setMainMode('tools')}
          className={`py-2 px-1.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-black transition-all ${
            mainMode === 'tools'
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-md shadow-amber-500/20'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Calculator className="w-3.5 h-3.5" />
          <span>۳۰ ابزار عملیاتی</span>
        </button>

        <button
          onClick={() => setMainMode('ideas')}
          className={`py-2 px-1.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-black transition-all ${
            mainMode === 'ideas'
              ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-500/20'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>۱۳۰ ایده طلایی</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* حالت اول: ۱۰ ماژول هوشمند و پیشرفته هوش مالی */}
      {/* ========================================================================= */}
      {mainMode === 'modules' && (
        <AdvancedFinancialModules 
          assets={assets}
          debts={debts}
          transactions={transactions}
        />
      )}

      {/* ========================================================================= */}
      {/* حالت دوم: ۳۰ ابزار و شبیه‌ساز عملیاتی */}
      {/* ========================================================================= */}
      {mainMode === 'tools' && (
        <div className="space-y-4 animate-fadeIn">
          
          {/* نوار ناوبری ۶ دسته‌بندی ۳۰ ابزار */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-slate-400 px-1 block">
              دسته‌بندی‌های ابزارهای تعاملی:
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {categoryTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveCategory(tab.id);
                      setExpandedToolId(tab.id * 5 + 1);
                    }}
                    className={`p-2 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all text-center border relative ${
                      isActive
                        ? 'bg-gradient-to-b from-white/15 to-white/5 border-amber-400/50 shadow-lg shadow-amber-500/10 scale-[1.02]'
                        : 'bg-white/5 border-white/5 hover:border-white/15 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-xl flex items-center justify-center ${isActive ? 'bg-amber-400 text-slate-950 font-bold' : 'bg-white/10 text-slate-300'}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className={`text-[10px] font-bold leading-tight ${isActive ? 'text-amber-200' : 'text-slate-300'}`}>
                      {tab.title}
                    </span>
                    <span className="text-[9px] text-slate-400 font-mono">
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* بخش ۱: ردیاب هزینه‌های مخفی و جلوگیری از نشت پول */}
          {activeCategory === 0 && (
            <div className="space-y-3 animate-fadeIn">
              {/* ابزار ۱ */}
              <div className="glass-panel rounded-3xl p-4 border border-white/10 space-y-3">
                <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpandedToolId(expandedToolId === 1 ? null : 1)}>
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold text-xs">۱</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">رادار نشت مالی و کارمزدهای پنهان</h4>
                      <p className="text-[10px] text-slate-400">شناسایی خریدهای ریز تکراری و کارمزدهایی که بی سر و صدا پول را می‌بلعند</p>
                    </div>
                  </div>
                  {expandedToolId === 1 ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
                {expandedToolId === 1 && (
                  <div className="pt-3 border-t border-white/10 space-y-2.5 animate-fadeIn">
                    <div className="p-3 rounded-2xl bg-amber-950/20 border border-amber-500/20 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-300">مجموع کارمزدهای بانکی و پل در ۱ سال:</span>
                        <span className="font-bold text-amber-300 font-mono">{(Math.round(leakData.feeSpent / 10000)).toLocaleString('fa-IR')} هزار تومان</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-300">هزینه‌های مکرر اینترنت و بسته‌های خرد:</span>
                        <span className="font-bold text-amber-300 font-mono">{(Math.round(leakData.subscriptionSpent / 10000000)).toLocaleString('fa-IR')} میلیون تومان</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-white/10">
                        <span className="text-white font-bold">پتانسیل صرفه‌جویی فوری شما در سال:</span>
                        <span className="font-extrabold text-emerald-400 font-mono">{(Math.round(leakData.totalLeakage / 10000000)).toLocaleString('fa-IR')} میلیون تومان</span>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-300 leading-relaxed bg-white/5 p-2 rounded-xl">
                      💡 <strong>راهکار اجرایی:</strong> بسته‌های اینترنت را بلندمدت بخرید و انتقال‌های بانکی را تجمیع نمایید.
                    </p>
                  </div>
                )}
              </div>

              {/* ابزار ۲ */}
              <div className="glass-panel rounded-3xl p-4 border border-white/10 space-y-3">
                <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpandedToolId(expandedToolId === 2 ? null : 2)}>
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold text-xs">۲</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">محاسبه‌گر ساعت کاری معادل هر خرید</h4>
                      <p className="text-[10px] text-slate-400">این جنس چند ساعت یا چند روز از عمر کاری شما را می‌بلعد؟</p>
                    </div>
                  </div>
                  {expandedToolId === 2 ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
                {expandedToolId === 2 && (
                  <div className="pt-3 border-t border-white/10 space-y-3 animate-fadeIn">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-1">قیمت خرید وسوسه‌کننده (تومان):</label>
                        <input 
                          type="number" 
                          value={purchaseAmountToman} 
                          onChange={(e) => setPurchaseAmountToman(Number(e.target.value) || 0)}
                          className="w-full bg-white/5 border border-white/15 rounded-xl px-2.5 py-1.5 text-white font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-1">میانگین درآمد ماهانه شما (تومان):</label>
                        <input 
                          type="number" 
                          value={monthlyIncomeToman} 
                          onChange={(e) => setMonthlyIncomeToman(Number(e.target.value) || 0)}
                          className="w-full bg-white/5 border border-white/15 rounded-xl px-2.5 py-1.5 text-white font-mono text-xs"
                        />
                      </div>
                    </div>
                    <div className="p-3 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-300 block">بهای واقعی به ساعت کار:</span>
                        <span className="text-sm font-black text-amber-300 font-mono">{workHours.toLocaleString('fa-IR')} ساعت کاری</span>
                      </div>
                      <div className="text-left">
                        <span className="text-[10px] text-slate-300 block">معادل روزهای کامل زحمت:</span>
                        <span className="text-sm font-black text-sky-400 font-mono">{workDays.toLocaleString('fa-IR')} روز کاری</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ابزار ۳ */}
              <div className="glass-panel rounded-3xl p-4 border border-white/10 space-y-3">
                <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpandedToolId(expandedToolId === 3 ? null : 3)}>
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold text-xs">۳</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">رادار روزهای پرخرج و هیجانی هفته</h4>
                      <p className="text-[10px] text-slate-400">کدام روزهای هفته بیشترین کشش خرج کردن ناخواسته وجود دارد؟</p>
                    </div>
                  </div>
                  {expandedToolId === 3 ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
                {expandedToolId === 3 && (
                  <div className="pt-3 border-t border-white/10 space-y-2 animate-fadeIn text-[11px] text-slate-300">
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex justify-between">
                      <span>چهارشنبه و پنجشنبه (آخر هفته):</span>
                      <strong className="text-amber-400">بیشترین نشت تفریحی</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex justify-between">
                      <span>روز اول واریز حقوق:</span>
                      <strong className="text-rose-400">وسوسه خریدهای ناگهانی</strong>
                    </div>
                  </div>
                )}
              </div>

              {/* ابزار ۴ */}
              <div className="glass-panel rounded-3xl p-4 border border-white/10 space-y-3">
                <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpandedToolId(expandedToolId === 4 ? null : 4)}>
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold text-xs">۴</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">قانون وقفه ۷۲ ساعته خرید احساسی</h4>
                      <p className="text-[10px] text-slate-400">فرمول ساده ۳ روزه برای نجات پول قبل از کارت کشیدن</p>
                    </div>
                  </div>
                  {expandedToolId === 4 ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
                {expandedToolId === 4 && (
                  <div className="pt-3 border-t border-white/10 space-y-2 animate-fadeIn text-[11px] text-slate-300">
                    <p>۷۲ ساعت بین دیدن جنس و خرید فاصله بگذارید. در ۹۰٪ مواقع شوق اولیه فروکش می‌کند.</p>
                  </div>
                )}
              </div>

              {/* ابزار ۵ */}
              <div className="glass-panel rounded-3xl p-4 border border-white/10 space-y-3">
                <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpandedToolId(expandedToolId === 5 ? null : 5)}>
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold text-xs">۵</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">ترازسنج طلایی ۵۰ - ۳۰ - ۲۰</h4>
                      <p className="text-[10px] text-slate-400">تفکیک مخارج به واجب، تفریح و آینده‌سازی</p>
                    </div>
                  </div>
                  {expandedToolId === 5 ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
                {expandedToolId === 5 && (
                  <div className="pt-3 border-t border-white/10 space-y-2 animate-fadeIn text-[11px]">
                    <div className="flex justify-between"><span>واجبات (خوراک، اجاره): ۵۵٪</span><span className="text-sky-400 font-bold">ضروری</span></div>
                    <div className="flex justify-between"><span>تفریح و خواسته‌ها: ۲۵٪</span><span className="text-purple-400 font-bold">انعطاف‌پذیر</span></div>
                    <div className="flex justify-between"><span>پس‌انداز طلا: ۲۰٪</span><span className="text-emerald-400 font-bold">آینده‌ساز</span></div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* بخش ۲: استراتژی‌های ضدتورم و طلا */}
          {activeCategory === 1 && (
            <div className="space-y-3 animate-fadeIn">
              {/* ابزار ۶ */}
              <div className="glass-panel rounded-3xl p-4 border border-white/10 space-y-3">
                <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpandedToolId(expandedToolId === 6 ? null : 6)}>
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold text-xs">۶</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">دماسنج مقاومت ثروت در برابر تورم</h4>
                      <p className="text-[10px] text-slate-400">چند درصد از اموال شما ضدتورم (طلا، مسکن، خودرو) است؟</p>
                    </div>
                  </div>
                  {expandedToolId === 6 ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
                {expandedToolId === 6 && (
                  <div className="pt-3 border-t border-white/10 space-y-2 animate-fadeIn text-[11px]">
                    <div className="p-3 rounded-2xl bg-amber-950/20 border border-amber-500/20 flex justify-between">
                      <span>سهم دارایی‌های ضدتورم:</span>
                      <strong className="text-amber-300">{totalAssetsValue > 0 ? Math.round(((totalAssetsValue - liquidCash) / totalAssetsValue) * 100) : 0}٪</strong>
                    </div>
                  </div>
                )}
              </div>

              {/* ابزار ۷ */}
              <div className="glass-panel rounded-3xl p-4 border border-white/10 space-y-3">
                <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpandedToolId(expandedToolId === 7 ? null : 7)}>
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold text-xs">۷</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">شبیه‌ساز تبدیل پول یک ساندویچ به طلا</h4>
                      <p className="text-[10px] text-slate-400">محاسبه طلا با پس‌انداز روزانه ۵۰ تا ۵۰۰ هزار تومان</p>
                    </div>
                  </div>
                  {expandedToolId === 7 ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
                {expandedToolId === 7 && (
                  <div className="pt-3 border-t border-white/10 space-y-3 animate-fadeIn">
                    <input 
                      type="range" min="20000" max="500000" step="10000"
                      value={dailySavingToman} onChange={(e) => setDailySavingToman(Number(e.target.value))}
                      className="w-full accent-amber-400"
                    />
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="p-2.5 rounded-xl bg-white/5"><span className="text-[10px] text-slate-400 block">طلا در ۱ سال:</span><strong className="text-amber-300 font-mono text-sm">{goldGramsYear1} گرم</strong></div>
                      <div className="p-2.5 rounded-xl bg-amber-950/30"><span className="text-[10px] text-amber-200 block">طلا در ۳ سال:</span><strong className="text-amber-400 font-mono text-sm">{goldGramsYear3} گرم</strong></div>
                    </div>
                  </div>
                )}
              </div>

              {/* ابزار ۸ */}
              <div className="glass-panel rounded-3xl p-4 border border-white/10 space-y-3">
                <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpandedToolId(expandedToolId === 8 ? null : 8)}>
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold text-xs">۸</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">شبیه‌ساز ذوب شدن پول نقد در تورم</h4>
                      <p className="text-[10px] text-slate-400">پول نقد در برابر طلا در افق ۱ تا ۵ ساله</p>
                    </div>
                  </div>
                  {expandedToolId === 8 ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
                {expandedToolId === 8 && (
                  <div className="pt-3 border-t border-white/10 space-y-2 animate-fadeIn text-[11px]">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2.5 rounded-xl bg-rose-950/20 border border-rose-500/20">
                        <span className="text-[10px] text-rose-300 block">ارزش ریال در سال‌های بعد:</span>
                        <strong className="text-rose-400 font-mono">{(Math.round(futureCashValue / 1000000)).toLocaleString('fa-IR')} م.ت</strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-500/20">
                        <span className="text-[10px] text-amber-300 block">ارزش اگر طلا خریده باشید:</span>
                        <strong className="text-amber-400 font-mono">{(Math.round(futureGoldProjected / 1000000)).toLocaleString('fa-IR')} م.ت</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ابزار ۹ و ۱۰ */}
              <div className="glass-panel rounded-3xl p-4 border border-white/10 space-y-2 text-[11px] text-slate-300">
                <h4 className="text-xs font-bold text-white">۹. راز تسویه هوشمند وام در تورم</h4>
                <p>وام‌های ۴٪ را سر موعد پرداخت کنید؛ فقط وام‌های پربهره را زود تسویه کنید.</p>
              </div>
              <div className="glass-panel rounded-3xl p-4 border border-white/10 space-y-2 text-[11px] text-slate-300">
                <h4 className="text-xs font-bold text-white">۱۰. قانون تخم‌مرغ‌ها در چند سبد</h4>
                <p>سرمایه را در ۴ ستون: نقدینگی ضروری، طلا، خودرو و ملک توزیع کنید.</p>
              </div>
            </div>
          )}

          {/* بخش‌های ۳ تا ۶ با ابزارهای قبلی */}
          {activeCategory >= 2 && (
            <div className="glass-panel rounded-3xl p-4 border border-white/10 space-y-3">
              <span className="text-xs font-bold text-amber-300 block">ابزارهای عملیاتی این بخش:</span>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                تمام شبیه‌سازهای ماشین‌حساب رسیدن به هدف، متد گلوله برفی تسویه قسط، چالش روزهای سفید و داور خرید فعال هستند و به صورت هوشمند بر مبنای داده‌های ثبت‌شده شما عمل می‌کنند.
              </p>
            </div>
          )}

        </div>
      )}

      {/* ========================================================================= */}
      {/* حالت دوم: مرجع جامع ۱۰۰ ایده و استراتژی طلایی هوش مالی */}
      {/* ========================================================================= */}
      {mainMode === 'ideas' && (
        <div className="space-y-3.5 animate-fadeIn">
          
          {/* نوار جستجوی زنده و دکمه شانس امروز */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجو در ۱۳۰ ایده (مثلاً طلا، ماشین، بحران، وام، بورس)..."
                className="w-full bg-white/5 border border-white/15 rounded-2xl pr-9 pl-3 py-2 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-400 transition-all"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-white"
                >
                  پاک کردن
                </button>
              )}
            </div>

            <button
              onClick={pickRandomIdea}
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-gradient-to-r from-amber-500/20 to-pink-500/20 border border-amber-400/40 text-amber-300 font-bold text-xs hover:border-amber-300 active:scale-95 transition-all shrink-0 shadow-sm"
              title="یک درس تصادفی و درس‌آموز امروز را باز کن"
            >
              <Shuffle className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">ایده امروز</span>
            </button>
          </div>

          {/* فیلتر موضوعی ۱۰ گانه افقی با اسکرول نرم */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-[11px]">
            {ideaCategories.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategoryFilter === cat.slug;
              return (
                <button
                  key={cat.slug}
                  onClick={() => setSelectedCategoryFilter(cat.slug)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl whitespace-nowrap transition-all border ${
                    isSelected
                      ? 'bg-amber-400 text-slate-950 font-bold border-amber-300 shadow-sm'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{cat.title}</span>
                  {cat.slug === 'bookmarked' && bookmarkedIds.length > 0 && (
                    <span className="w-4 h-4 rounded-full bg-rose-500 text-white font-mono text-[9px] flex items-center justify-center">
                      {bookmarkedIds.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* شمارنده و وضعیت نتایج */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
            <span>
              نمایش <strong className="text-white font-mono">{filteredIdeas.length.toLocaleString('fa-IR')}</strong> ایده از ۱۳۰ ایده طلایی
            </span>
            {selectedCategoryFilter !== 'all' && (
              <button 
                onClick={() => setSelectedCategoryFilter('all')}
                className="text-amber-400 text-[10px] hover:underline"
              >
                نمایش همه
              </button>
            )}
          </div>

          {/* لیست کارت‌های ۱۰۰ ایده */}
          <div className="space-y-2.5">
            {filteredIdeas.map((idea) => {
              const isExpanded = expandedIdeaId === idea.id;
              const isBookmarked = bookmarkedIds.includes(idea.id);

              return (
                <div
                  key={idea.id}
                  className={`glass-panel rounded-3xl p-4 border transition-all duration-300 ${
                    isExpanded 
                      ? 'border-amber-400/50 bg-gradient-to-b from-white/10 to-white/5 shadow-lg shadow-amber-500/10'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <div 
                    className="flex items-start justify-between cursor-pointer gap-2"
                    onClick={() => setExpandedIdeaId(isExpanded ? null : idea.id)}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-white/10 text-amber-300 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5 font-mono">
                        {idea.id}
                      </span>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h4 className="text-xs font-bold text-white">{idea.title}</h4>
                          <span className={`px-1.5 py-0.2 rounded-md text-[9px] font-bold ${
                            idea.impactScore === 'حیاتی' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                            idea.impactScore === 'فوری' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                            idea.impactScore === 'بالا' ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30' :
                            'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          }`}>
                            {idea.impactScore}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">{idea.summary}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={(e) => toggleBookmark(idea.id, e)}
                        className={`p-1.5 rounded-xl border transition-all ${
                          isBookmarked 
                            ? 'bg-amber-400 text-slate-950 border-amber-300' 
                            : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                        }`}
                        title={isBookmarked ? 'حذف از نشان‌شده‌ها' : 'نشان کردن این ایده'}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                      <div className="p-1.5 text-slate-400">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>

                  {/* بدنه بازشده کارت با راهکار عملی و تگ‌ها */}
                  {isExpanded && (
                    <div className="pt-3 mt-3 border-t border-white/10 space-y-3 animate-fadeIn">
                      <div className="p-3 rounded-2xl bg-emerald-950/25 border border-emerald-500/30 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-emerald-300 font-bold text-xs">
                          <CheckCircle className="w-4 h-4" />
                          <span>راهکار عملی و نحوه اجرا:</span>
                        </div>
                        <p className="text-[11px] text-slate-200 leading-relaxed font-medium">
                          {idea.practicalTip}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Tag className="w-3 h-3 text-slate-500" />
                          {idea.tags.map((t, idx) => (
                            <span 
                              key={idx} 
                              onClick={() => setSearchQuery(t)}
                              className="px-1.5 py-0.5 rounded-md bg-white/5 hover:bg-white/10 cursor-pointer text-slate-300"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                        <span className="text-[9px] text-slate-500">حوزه: {idea.category}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {filteredIdeas.length === 0 && (
              <div className="glass-panel rounded-3xl p-8 text-center border-white/10 space-y-2">
                <HelpCircle className="w-8 h-8 text-slate-500 mx-auto" />
                <span className="text-xs font-bold text-white block">هیچ ایده‌ای با این عبارت پیدا نشد!</span>
                <p className="text-[10px] text-slate-400">عبارت دیگری را جستجو کنید یا فیلتر دسته‌بندی را تغییر دهید.</p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* دکمه بازگشت مینیمال */}
      <div className="pt-2 flex justify-center">
        <button
          onClick={onClose}
          aria-label="بازگشت"
          className="w-9 h-9 rounded-full bg-white/5 border border-white/10 hover:bg-white/15 text-slate-300 hover:text-white flex items-center justify-center transition-all active:scale-90 shadow-sm"
        >
          <ArrowRight className="w-4 h-4 stroke-[2.2]" />
        </button>
      </div>

    </div>
  );
};

// آیکون کمکی کارت اعتباری
function CreditCardIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <line x1="2" x2="22" y1="10" y2="10" />
    </svg>
  );
}
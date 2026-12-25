import React, { useState } from 'react';
import { AssetItem, DebtItem, BankTransaction } from '../types';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  Play, 
  Pause, 
  Shield, 
  Award, 
  Clock, 
  Compass, 
  Heart, 
  Smile, 
  Users, 
  Camera, 
  CheckCircle, 
  AlertCircle, 
  Calendar, 
  Zap, 
  Sparkles, 
  TrendingUp, 
  TrendingDown, 
  Send, 
  MessageSquare, 
  Share2, 
  HelpCircle, 
  RefreshCw, 
  Moon, 
  Sun, 
  Sliders, 
  Target, 
  Receipt, 
  Coins, 
  Flame, 
  Check, 
  Plus, 
  Trash2, 
  ShoppingBag,
  Car,
  Home,
  CreditCard,
  ChevronDown,
  ChevronUp,
  Shuffle
} from 'lucide-react';

interface AdvancedFinancialModulesProps {
  assets: AssetItem[];
  debts: DebtItem[];
  transactions: BankTransaction[];
}

export const AdvancedFinancialModules: React.FC<AdvancedFinancialModulesProps> = ({
  assets,
  debts,
  transactions
}) => {
  // ماژول فعال (از ۰ تا ۹)
  const [activeModuleIndex, setActiveModuleIndex] = useState<number>(0);

  // ==========================================
  // وضعیت‌های ماژول ۱: رفیق صوتی هوش مالی
  // ==========================================
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [voiceQuery, setVoiceQuery] = useState<string>('امروز ۴۵۰ هزار تومان دادم بنزین و کارواش');
  const [voiceAnswer, setVoiceAnswer] = useState<string>(
    'عالی ثبتش کردم! ۴۵۰ تومن در دسته خودرو ذخیره شد. تا پایان ماه هنوز ۲.۱ میلیون تومان سقف برای بنزین و نگهداری ماشین داری، پس اوضاع کاملاً تحت کنترله.'
  );
  const [isPlayingDailyPodcast, setIsPlayingDailyPodcast] = useState<boolean>(false);

  // ==========================================
  // وضعیت‌های ماژول ۲: چراغ راهنمای خرید
  // ==========================================
  const [simNewExpense, setSimNewExpense] = useState<number>(300000);
  const [selectedBudgetCat, setSelectedBudgetCat] = useState<'food' | 'fun' | 'car' | 'clothes'>('fun');

  // ==========================================
  // وضعیت‌های ماژول ۳: نقشه راه آزادی مالی
  // ==========================================
  const [completedSteps, setCompletedSteps] = useState<number[]>([1, 2]);

  // ==========================================
  // وضعیت‌های ماژول ۴: ماشین زمان تورم
  // ==========================================
  const [timeMachineYear, setTimeMachineYear] = useState<number>(0); // -3, 0, +3
  const [timeMachineAsset, setTimeMachineAsset] = useState<string>('خودرو (حدود ۸۰۰ میلیون تومان)');

  // ==========================================
  // وضعیت‌های ماژول ۵: صندوق آرزوهای خانوادگی
  // ==========================================
  const [familyGoalTitle, setFamilyGoalTitle] = useState<string>('خرید مسکن جدید و بزرگ‌تر');
  const [familyTargetToman, setFamilyTargetToman] = useState<number>(1200000000);
  const [familySavedToman, setFamilySavedToman] = useState<number>(450000000);
  const [newContributionToman, setNewContributionToman] = useState<number>(5000000);
  const [contributorName, setContributorName] = useState<string>('علی');

  // ==========================================
  // وضعیت‌های ماژول ۶: بازرس هوشمند رسید
  // ==========================================
  const [receiptScanned, setReceiptScanned] = useState<boolean>(true);

  // ==========================================
  // وضعیت‌های ماژول ۷: کلینیک نجات از بدهی
  // ==========================================
  const [extraMonthlyPaymentToman, setExtraMonthlyPaymentToman] = useState<number>(2000000);

  // ==========================================
  // وضعیت‌های ماژول ۸: کوییز روزانه هوش مالی
  // ==========================================
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [quizAnswered, setQuizAnswered] = useState<boolean>(false);

  // ==========================================
  // وضعیت‌های ماژول ۹: اتاق آرامش مالی
  // ==========================================
  const [zenModeActive, setZenModeActive] = useState<boolean>(false);
  const [zenStepDone, setZenStepDone] = useState<boolean[]>([false, false, false]);

  // ==========================================
  // وضعیت‌های ماژول ۱۰: دفترچه بده‌بستان و قرض
  // ==========================================
  const [debtsList, setDebtsList] = useState([
    { id: '1', person: 'رضا مرادی (همکار)', amount: 4500000, type: 'receivable', dueDate: '۱۴۰۳/۰۹/۱۵', phone: '09121112233' },
    { id: '2', person: 'فروشگاه ابزار احمدی', amount: 1200000, type: 'payable', dueDate: '۱۴۰۳/۰۹/۰۱', phone: '09354445566' },
    { id: '3', person: 'محمد علیزاده (پسرخاله)', amount: 15000000, type: 'receivable', dueDate: '۱۴۰۳/۱۰/۰۱', phone: '09197778899' },
  ]);
  const [copiedReminderId, setCopiedReminderId] = useState<string | null>(null);

  // لیست عناوین ۱۰ ماژول
  const modulesNav = [
    { id: 0, title: 'رفیق صوتی هوش مالی', icon: Mic, badge: 'هوشمند' },
    { id: 1, title: 'چراغ راهنمای خرید', icon: Target, badge: 'زنده' },
    { id: 2, title: 'نقشه آزادی مالی', icon: Award, badge: 'بازی‌وار' },
    { id: 3, title: 'ماشین‌زمان تورم', icon: Clock, badge: 'شبیه‌ساز' },
    { id: 4, title: 'صندوق آرزوی خانواده', icon: Users, badge: 'مشترک' },
    { id: 5, title: 'بازرس هوشمند رسید', icon: Receipt, badge: 'اسکنر' },
    { id: 6, title: 'کلینیک نجات از بدهی', icon: Shield, badge: 'روزشمار' },
    { id: 7, title: 'کوییز روزانه هوش مالی', icon: Sparkles, badge: 'آموزش' },
    { id: 8, title: 'اتاق آرامش مالی', icon: Moon, badge: 'ضداسترس' },
    { id: 9, title: 'دفترچه طلب و بده‌بستان', icon: Coins, badge: 'پیامک' },
  ];

  // کپی متن یادآوری بدهی
  const handleCopyReminder = (item: typeof debtsList[0]) => {
    const text = `سلام ${item.person} عزیز، وقتت بخیر. یادآوری محترمانه بابت مبلغ ${item.amount.toLocaleString('fa-IR')} تومان در تاریخ ${item.dueDate}. ممنون از خوش‌قولی و اعتمادت.`;
    navigator.clipboard.writeText(text);
    setCopiedReminderId(item.id);
    setTimeout(() => setCopiedReminderId(null), 3000);
  };

  // مجموع طلب‌ها
  const totalReceivable = debtsList.filter(d => d.type === 'receivable').reduce((s, d) => s + d.amount, 0);

  return (
    <div className={`space-y-4 text-xs transition-colors duration-500 ${zenModeActive ? 'bg-slate-950/90 p-4 rounded-3xl border border-sky-500/30' : ''}`}>
      
      {/* هدر ماژول‌های پیشرفته */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-400 to-indigo-600 text-white flex items-center justify-center font-black shadow-md shadow-indigo-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-xs font-black text-white">۱۰ ماژول پیشرفته هوش مالی ابارول</h3>
            <p className="text-[10px] text-slate-400">کنترل ملموس، پیشگیری از نشت پول و استراتژی‌های ضدتورمی</p>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 border border-cyan-400/30 text-[9px] font-bold">
          نسخه فوق‌هوشمند
        </span>
      </div>

      {/* نوار ناوبری ۱۰ ماژول با اسکرول نرم افقی */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1.5 no-scrollbar">
        {modulesNav.map((m) => {
          const Icon = m.icon;
          const isActive = activeModuleIndex === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setActiveModuleIndex(m.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl whitespace-nowrap transition-all border shrink-0 ${
                isActive
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black border-amber-300 shadow-md shadow-amber-500/20 scale-[1.02]'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{m.title}</span>
              <span className={`px-1.5 py-0.2 rounded-md text-[8px] font-mono ${isActive ? 'bg-black/20 text-slate-950' : 'bg-white/10 text-slate-400'}`}>
                {m.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* ماژول ۱: رفیق صوتی هوش مالی و پادکست روزانه */}
      {/* ========================================================================= */}
      {activeModuleIndex === 0 && (
        <div className="glass-panel rounded-3xl p-5 border border-white/10 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-amber-300 flex items-center gap-2">
              <Mic className="w-4 h-4 text-amber-400" />
              دستیار صوتی و گفتگوی خودمانی هوش مالی
            </span>
            <span className="text-[10px] text-slate-400">ثبت خرج با گفتار و مشاوره فوری</span>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-b from-indigo-950/40 to-slate-900/60 border border-indigo-500/20 text-center space-y-3">
            <div className="relative inline-block">
              <button
                onClick={() => {
                  setIsRecording(!isRecording);
                  if (!isRecording) {
                    setTimeout(() => {
                      setIsRecording(false);
                      setVoiceQuery('امروز ۶۲۰ هزار تومان برای خرید گوشت و مرغ دادم');
                      setVoiceAnswer('درست ثبت شد! ۶۲۰ تومن رفت تو دسته خوراک ضروری خانه. وضعیت دخل و خرجت این هفته عالیه.');
                    }, 2500);
                  }
                }}
                className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto transition-all duration-300 shadow-xl ${
                  isRecording 
                    ? 'bg-rose-500 text-white animate-pulse shadow-rose-500/50 scale-110' 
                    : 'bg-gradient-to-tr from-amber-400 to-orange-500 text-slate-950 shadow-amber-500/30 hover:scale-105 active:scale-95'
                }`}
              >
                {isRecording ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
              </button>
              {isRecording && (
                <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] text-rose-400 font-bold whitespace-nowrap animate-pulse">
                  در حال شنیدن صدای شما...
                </span>
              )}
            </div>

            <p className="text-[11px] text-slate-300 pt-1">
              {isRecording ? 'با زبان خودمانی بگویید چه خریدی انجام دادید یا سوالتان را بپرسید...' : 'دکمه میکروفون را لمس کنید و راحت صحبت کنید (نیازی به تایپ نیست!)'}
            </p>
          </div>

          {/* متن صحبت و پاسخ دستیار */}
          <div className="space-y-2">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-2">
              <span className="text-amber-300 font-bold text-xs shrink-0">گفتار شما:</span>
              <span className="text-[11px] text-slate-200">«{voiceQuery}»</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-950/25 border border-emerald-500/30 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-emerald-300 font-bold text-xs block mb-1">پاسخ هوشمند کوچ مالی:</span>
                <p className="text-[11px] text-slate-200 leading-relaxed font-medium">{voiceAnswer}</p>
              </div>
            </div>
          </div>

          {/* پادکست ۱ دقیقه‌ای شبانه */}
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center">
                <Volume2 className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-white block">پادکست ۱ دقیقه‌ای وضعیت امروز</span>
                <span className="text-[10px] text-slate-400 block">مرور خودمانی اتفاقات مالی امروز با صدای آرام‌بخش</span>
              </div>
            </div>

            <button
              onClick={() => setIsPlayingDailyPodcast(!isPlayingDailyPodcast)}
              className="px-3 py-1.5 rounded-xl bg-purple-500/30 text-purple-200 border border-purple-400/40 font-bold text-xs flex items-center gap-1.5 active:scale-95 transition-all"
            >
              {isPlayingDailyPodcast ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlayingDailyPodcast ? 'توقف' : 'پخش'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ماژول ۲: چراغ راهنمای خرید و سقف بودجه لحظه‌ای */}
      {/* ========================================================================= */}
      {activeModuleIndex === 1 && (
        <div className="glass-panel rounded-3xl p-5 border border-white/10 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-amber-300 flex items-center gap-2">
              <Target className="w-4 h-4 text-amber-400" />
              چراغ راهنمای خرید و سقف بودجه زنده
            </span>
            <span className="text-[10px] text-slate-400">ترمز روانی هوشمند قبل از کارت کشیدن</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { key: 'food', title: 'خوراک و غذا', current: 75, status: 'green', color: 'emerald' },
              { key: 'fun', title: 'تفریح و کافه', current: 88, status: 'yellow', color: 'amber' },
              { key: 'car', title: 'خودرو و بنزین', current: 45, status: 'green', color: 'emerald' },
              { key: 'clothes', title: 'لباس و کفش', current: 104, status: 'red', color: 'rose' },
            ].map((cat) => (
              <div 
                key={cat.key}
                onClick={() => setSelectedBudgetCat(cat.key as any)}
                className={`p-3 rounded-2xl border text-center cursor-pointer transition-all ${
                  selectedBudgetCat === cat.key 
                    ? 'border-amber-400 bg-white/10 scale-105' 
                    : 'border-white/10 bg-white/5 hover:border-white/20'
                }`}
              >
                <div className={`w-3 h-3 rounded-full mx-auto mb-1.5 shadow-md ${
                  cat.status === 'green' ? 'bg-emerald-400 shadow-emerald-500/50' :
                  cat.status === 'yellow' ? 'bg-amber-400 shadow-amber-500/50 animate-pulse' :
                  'bg-rose-500 shadow-rose-500/50 animate-ping'
                }`} />
                <span className="text-[11px] font-bold text-white block">{cat.title}</span>
                <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{cat.current}٪ مصرف</span>
              </div>
            ))}
          </div>

          {/* شبیه‌ساز خرید جدید و بررسی وضعیت چراغ */}
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200">شبیه‌ساز خرید جدید قبل از کارت کشیدن:</span>
              <span className="text-[11px] text-amber-300 font-mono">{simNewExpense.toLocaleString('fa-IR')} تومان</span>
            </div>

            <input 
              type="range" min="50000" max="2000000" step="50000"
              value={simNewExpense} onChange={(e) => setSimNewExpense(Number(e.target.value))}
              className="w-full accent-amber-400"
            />

            <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-[11px] text-amber-200 leading-relaxed">
              ⚠️ <strong>وضعیت چراغ پس از این خرید:</strong> با پرداخت این {simNewExpense.toLocaleString('fa-IR')} تومان، سقف ماهانه بخش تفریحات به ۹۵٪ می‌رسد (چراغ قرمز نزدیک است!). توصیه می‌کنیم این خرید را به ابتدای ماه بعد موکول کنید.
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ماژول ۳: نقشه راه تصویری آزادی مالی */}
      {/* ========================================================================= */}
      {activeModuleIndex === 2 && (
        <div className="glass-panel rounded-3xl p-5 border border-white/10 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-amber-300 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              نقشه راه ۵ مرحله‌ای سفر به آزادی مالی
            </span>
            <span className="text-[10px] text-slate-400">صعود مرحله‌به‌مرحله به قله ثروت</span>
          </div>

          <div className="space-y-2.5">
            {[
              { step: 1, title: 'گام اول: مسدود کردن نشت‌های پول و کارمزدها', desc: 'حذف اشتراک‌های بی‌استفاده و هزینه‌های ریز پنهان', reward: 'مدال دیده‌بان سرمایه' },
              { step: 2, title: 'گام دوم: صندوق نجات اضطراری ۳ ماهه', desc: 'نگهداری هزینه ۳ ماه خوراک و اجاره در حسابی امن', reward: 'مدال سپر فولادین' },
              { step: 3, title: 'گام سوم: پاکسازی کامل چک‌ها و بدهی‌های شخصی', desc: 'صفر کردن اقساط پربهره و آرامش کامل ذهن', reward: 'مدال فاتح بدهی' },
              { step: 4, title: 'گام چهارم: تبدیل منظم پس‌اندازها به طلای آب‌شده', desc: 'ساخت دارایی سخت و ضدتورمی پایدار', reward: 'مدال شمش طلایی' },
              { step: 5, title: 'گام پنجم: آزادی کامل مالی و درآمد غیرفعال', desc: 'تامین تمام مخارج زندگی از سود و اجاره دارایی‌ها', reward: 'نشان فرمانروای دارایی' },
            ].map((st) => {
              const isDone = completedSteps.includes(st.step);
              return (
                <div 
                  key={st.step}
                  className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
                    isDone 
                      ? 'bg-emerald-950/20 border-emerald-500/30 text-white' 
                      : 'bg-white/5 border-white/10 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs ${
                      isDone ? 'bg-emerald-500 text-slate-950 font-black' : 'bg-white/10 text-slate-400'
                    }`}>
                      {isDone ? <Check className="w-4 h-4" /> : st.step}
                    </span>
                    <div>
                      <h4 className={`text-xs font-bold ${isDone ? 'text-emerald-300' : 'text-slate-200'}`}>{st.title}</h4>
                      <p className="text-[10px] text-slate-400">{st.desc}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setCompletedSteps(prev => 
                        prev.includes(st.step) ? prev.filter(x => x !== st.step) : [...prev, st.step]
                      );
                    }}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-bold active:scale-95 transition-all ${
                      isDone 
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                        : 'bg-white/5 text-slate-300 border border-white/10'
                    }`}
                  >
                    {isDone ? 'تکمیل شد ✅' : 'ثبت انجام'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ماژول ۴: ماشین‌زمان تورم و برابری دارایی‌ها */}
      {/* ========================================================================= */}
      {activeModuleIndex === 3 && (
        <div className="glass-panel rounded-3xl p-5 border border-white/10 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-amber-300 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              ماشین‌زمان تورم: برابری قدرت خرید در گذر سال‌ها
            </span>
            <span className="text-[10px] text-slate-400">چگونه دارایی فیزیکی ارزش را نجات می‌دهد؟</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { val: -3, label: '۳ سال قبل (۱۳۹۹)' },
              { val: 0, label: 'امروز (۱۴۰۳)' },
              { val: 3, label: '۳ سال آینده (۱۴۰۶)' }
            ].map((y) => (
              <button
                key={y.val}
                onClick={() => setTimeMachineYear(y.val)}
                className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                  timeMachineYear === y.val 
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md' 
                    : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                {y.label}
              </button>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950/30 to-slate-900 border border-indigo-500/30 space-y-3">
            <span className="text-xs font-bold text-white block">ارزش یک خودروی ۸۰۰ میلیون تومانی در این مقطع:</span>
            
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] text-slate-400 block">برابری با سکه طلا:</span>
                <span className="text-sm font-black text-amber-300 font-mono block mt-1">
                  {timeMachineYear === -3 ? '۶۵ سکه تمام' : timeMachineYear === 0 ? '۱۶ سکه تمام' : '۸ سکه تمام'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] text-slate-400 block">برابری با مسکن:</span>
                <span className="text-sm font-black text-sky-300 font-mono block mt-1">
                  {timeMachineYear === -3 ? '۴۵ متر آپارتمان' : timeMachineYear === 0 ? '۱۰ متر آپارتمان' : '۵ متر آپارتمان'}
                </span>
              </div>
            </div>

            <p className="text-[10px] text-slate-300 leading-relaxed bg-black/30 p-2.5 rounded-xl border border-white/5">
              💡 <strong>نتیجه‌گیری هوش مالی:</strong> اگر به جای نگهداری خودرو، پول آن را نقد در بانک گذاشته بودید، امروز تنها می‌توانستید ۱ متر خانه بخرید! دارایی فیزیکی بهترین پناهگاه در برابر تورم است.
            </p>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ماژول ۵: صندوق آرزوهای مشترک خانواده */}
      {/* ========================================================================= */}
      {activeModuleIndex === 4 && (
        <div className="glass-panel rounded-3xl p-5 border border-white/10 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-amber-300 flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-400" />
              صندوق آرزوها و پس‌انداز مشترک خانواده
            </span>
            <span className="text-[10px] text-slate-400">همدلی مالی زن و شوهر بدون تنش</span>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-r from-pink-950/20 via-purple-950/20 to-indigo-950/20 border border-pink-500/20 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-black text-white">{familyGoalTitle}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">هدف مشترک اعضای خانه</span>
              </div>
              <div className="text-left font-mono">
                <span className="text-xs font-bold text-amber-300">
                  {Math.round((familySavedToman / familyTargetToman) * 100)}٪ تکمیل
                </span>
              </div>
            </div>

            {/* نوار مایع پیشرفت هدف */}
            <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden relative">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-amber-400 transition-all duration-1000"
                style={{ width: `${Math.round((familySavedToman / familyTargetToman) * 100)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-300">
              <span>جمع‌شده: <strong className="text-emerald-300 font-mono">{(Math.round(familySavedToman / 1000000)).toLocaleString('fa-IR')} م.ت</strong></span>
              <span>مبلغ نهایی: <strong className="text-white font-mono">{(Math.round(familyTargetToman / 1000000)).toLocaleString('fa-IR')} م.ت</strong></span>
            </div>
          </div>

          {/* فرم واریز خرد جدید */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">مبلغ واریزی جدید (تومان):</label>
              <input 
                type="number"
                value={newContributionToman}
                onChange={(e) => setNewContributionToman(Number(e.target.value) || 0)}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-2.5 py-1 text-white font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">نام واریزکننده:</label>
              <input 
                type="text"
                value={contributorName}
                onChange={(e) => setContributorName(e.target.value)}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-2.5 py-1 text-white text-xs"
              />
            </div>
          </div>

          <button
            onClick={() => {
              setFamilySavedToman(prev => prev + newContributionToman);
              setNewContributionToman(0);
            }}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-xs active:scale-95 transition-all shadow-md"
          >
            + ثبت واریز در قلک آرزوی مشترک
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ماژول ۶: بازرس هوشمند رسید و فاکتور فروشگاه */}
      {/* ========================================================================= */}
      {activeModuleIndex === 5 && (
        <div className="glass-panel rounded-3xl p-5 border border-white/10 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-amber-300 flex items-center gap-2">
              <Receipt className="w-4 h-4 text-amber-400" />
              بازرس هوشمند رسید: تفکیک ضروریات از هوس‌های اضافه
            </span>
            <span className="text-[10px] text-slate-400">تحلیل خودکار عکس فاکتور خرید</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {/* ستون ضروریات */}
            <div className="p-3.5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-2">
              <span className="text-xs font-bold text-emerald-300 block">✅ ضروریات واقعی (۶۲٪ فاکتور):</span>
              <ul className="text-[10px] text-slate-300 space-y-1 list-disc list-inside">
                <li>گوشت و مرغ تازه: ۶۸۰,۰۰۰ ت</li>
                <li>برنج و روغن سرخ‌کردنی: ۴۵۰,۰۰۰ ت</li>
                <li>لبنیات و نان: ۱۸۰,۰۰۰ ت</li>
              </ul>
            </div>

            {/* ستون هوس‌ها */}
            <div className="p-3.5 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-2">
              <span className="text-xs font-bold text-rose-300 block">⚠️ هوس‌های اضافه (۳۸٪ فاکتور):</span>
              <ul className="text-[10px] text-slate-300 space-y-1 list-disc list-inside">
                <li>نوشابه و چیپس: ۱۴۰,۰۰۰ ت</li>
                <li>شکلات و بیسکویت لوکس: ۲۱۰,۰۰۰ ت</li>
                <li>شمع و اکسسوری تزئینی: ۲۸۰,۰۰۰ ت</li>
              </ul>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-amber-950/30 border border-amber-500/30 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-300 block">مبلغ هدررفته در این خرید:</span>
              <span className="text-xs font-extrabold text-rose-400 font-mono">۶۳۰,۰۰۰ تومان</span>
            </div>
            <div className="text-left">
              <span className="text-[10px] text-slate-300 block">معادل طلا در پایان سال:</span>
              <span className="text-xs font-extrabold text-amber-300 font-mono">حدود ۱.۸ گرم طلا</span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ماژول ۷: کلینیک نجات از اقساط و بدهی‌ها */}
      {/* ========================================================================= */}
      {activeModuleIndex === 6 && (
        <div className="glass-panel rounded-3xl p-5 border border-white/10 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-amber-300 flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-400" />
              کلینیک نجات از بدهی‌ها و روزشمار آزادی
            </span>
            <span className="text-[10px] text-slate-400">محاسبه روزشمار صفر شدن اقساط</span>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 text-center space-y-1.5">
            <span className="text-[10px] text-slate-400 block">تاریخ رهایی کامل شما از تمام بدهی‌ها:</span>
            <span className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-emerald-400 font-mono block">
              ۱۸ ماه دیگر (اردیبهشت ۱۴۰۵)
            </span>
            <span className="text-[10px] text-slate-300 block">در صورتی که اقساط عادی ماهانه ادامه یابد</span>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <label className="text-[10px] text-slate-400 block">شبیه‌ساز پرداخت قسط اضافه (متد گلوله برفی):</label>
            <input 
              type="range" min="500000" max="5000000" step="500000"
              value={extraMonthlyPaymentToman} onChange={(e) => setExtraMonthlyPaymentToman(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
            <div className="flex justify-between text-[11px] text-slate-300">
              <span>افزایش ماهانه: <strong className="text-amber-300 font-mono">{(extraMonthlyPaymentToman / 1000000).toLocaleString('fa-IR')} م.ت</strong></span>
              <span>رهایی زودتر: <strong className="text-emerald-400 font-mono">۶ ماه زودتر!</strong></span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ماژول ۸: کوییز روزانه هوش مالی */}
      {/* ========================================================================= */}
      {activeModuleIndex === 7 && (
        <div className="glass-panel rounded-3xl p-5 border border-white/10 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-amber-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              کوییز ۳۰ ثانیه‌ای امروز: معمای هوش مالی
            </span>
            <span className="text-[10px] text-slate-400">کسب ستاره و ارتقای مهارت</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <h4 className="text-xs font-bold text-white leading-relaxed">
              ❓ سوال امروز: اگر ۵۰ میلیون تومان پاداش کاری دریافت کنید و قصد حفظ ارزش آن را داشته باشید، کدام تصمیم عاقلانه‌تر است؟
            </h4>

            <div className="space-y-1.5">
              {[
                { id: 1, text: 'خرید یک گوشی پرچمدار جدید و تعویض گوشی فعلی', isCorrect: false },
                { id: 2, text: 'نگهداری پول نقد در حساب جاری با رمز پویا', isCorrect: false },
                { id: 3, text: 'تبدیل فوری به طلای آب‌شده یا سکه با فاکتور معتبر', isCorrect: true },
                { id: 4, text: 'سرمایه‌گذاری در کانال‌های تلگرامی با سود تضمینی ۲۰٪ ماهانه', isCorrect: false },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    setSelectedQuizOption(opt.id);
                    setQuizAnswered(true);
                  }}
                  className={`w-full p-2.5 rounded-xl text-right text-xs transition-all border flex items-center justify-between ${
                    quizAnswered && opt.isCorrect 
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                      : quizAnswered && selectedQuizOption === opt.id && !opt.isCorrect
                      ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                      : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span>{opt.text}</span>
                  {quizAnswered && opt.isCorrect && <CheckCircle className="w-4 h-4 text-emerald-400" />}
                </button>
              ))}
            </div>

            {quizAnswered && (
              <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-[11px] text-emerald-300 leading-relaxed animate-fadeIn">
                🏆 <strong>پاسخ درست:</strong> طلا و سکه ارزش ذاتی ضدتورمی دارند. گوشی مستهلک می‌شود، پول نقد در تورم آب می‌رود و کانال‌های سود تضمینی کلاهبرداری هستند!
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ماژول ۹: اتاق آرامش مالی (ضداسترس) */}
      {/* ========================================================================= */}
      {activeModuleIndex === 8 && (
        <div className="glass-panel rounded-3xl p-5 border border-sky-500/30 space-y-4 animate-fadeIn bg-slate-950">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-sky-300 flex items-center gap-2">
              <Moon className="w-4 h-4 text-sky-400" />
              اتاق آرامش مالی (مهار اضطراب گرانی و بدهی)
            </span>
            <button
              onClick={() => setZenModeActive(!zenModeActive)}
              className="px-2.5 py-1 rounded-xl bg-sky-500/20 text-sky-300 border border-sky-400/30 text-[10px] font-bold"
            >
              {zenModeActive ? 'خروج از حالت ذن' : 'ورود به حالت ذن'}
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-sky-950/30 border border-sky-500/20 text-center space-y-2">
            <Smile className="w-8 h-8 text-sky-400 mx-auto" />
            <h4 className="text-xs font-bold text-white">یک نفس عمیق بکشید؛ پول وسیله است نه هدف زندگی!</h4>
            <p className="text-[11px] text-slate-300 leading-relaxed max-w-sm mx-auto">
              بدهی‌ها و چالش‌های مالی با اضطراب حل نمی‌شوند، بلکه با اقدامات کوچک ۵ دقیقه‌ای کنترل می‌گردند.
            </p>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-200 block">۳ قدم کوچک ۵ دقیقه‌ای که همین الان آرامتان می‌کند:</span>
            {[
              'یک لیوان آب بنوشید و تا ۲۴ ساعت آینده از چک کردن مداوم قیمت دلار و طلا خودداری کنید.',
              'با طلبکار یا صاحبخانه تماس بگیرید و با صداقت و احترام مهلت مشخص تعیین کنید (ابهام استرس می‌آورد، شفافیت آرامش).',
              'یک وسیله بدون استفاده در خانه را برای فروش در دیوار عکس بگیرید تا پول نقد به دست بیاید.'
            ].map((st, i) => (
              <label 
                key={i}
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/5 cursor-pointer text-xs text-slate-300"
              >
                <input 
                  type="checkbox"
                  checked={zenStepDone[i]}
                  onChange={(e) => {
                    const next = [...zenStepDone];
                    next[i] = e.target.checked;
                    setZenStepDone(next);
                  }}
                  className="accent-sky-400 rounded"
                />
                <span className={zenStepDone[i] ? 'line-through text-slate-500' : ''}>{st}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ماژول ۱۰: دفترچه بده‌بستان و قرض با اشخاص */}
      {/* ========================================================================= */}
      {activeModuleIndex === 9 && (
        <div className="glass-panel rounded-3xl p-5 border border-white/10 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-amber-300 flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-400" />
              دفترچه بده‌بستان، دنگ و قرض با اشخاص
            </span>
            <span className="text-[10px] text-slate-400">ارسال پیامک محترمانه بدون خجالت</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-950/20 border border-amber-500/20 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-300 block">مجموع طلب‌های سرگردان شما از دیگران:</span>
              <span className="text-sm font-black text-amber-300 font-mono">
                {totalReceivable.toLocaleString('fa-IR')} تومان
              </span>
            </div>
            <span className="text-[10px] text-emerald-400 bg-emerald-950/40 px-2 py-1 rounded-xl border border-emerald-500/20">
              معادل ۴ گرم طلا در بازار
            </span>
          </div>

          <div className="space-y-2">
            {debtsList.map((item) => (
              <div 
                key={item.id}
                className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{item.person}</span>
                    <span className={`px-1.5 py-0.2 rounded-md text-[9px] font-bold ${
                      item.type === 'receivable' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                    }`}>
                      {item.type === 'receivable' ? 'طلب من' : 'بدهی من'}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 block font-mono mt-0.5">
                    مبلغ: {item.amount.toLocaleString('fa-IR')} تومان • موعد: {item.dueDate}
                  </span>
                </div>

                {item.type === 'receivable' && (
                  <button
                    onClick={() => handleCopyReminder(item)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[10px] font-bold active:scale-95 transition-all"
                  >
                    <Share2 className="w-3 h-3" />
                    <span>{copiedReminderId === item.id ? 'متن کپی شد! ✅' : 'پیامک یادآوری'}</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
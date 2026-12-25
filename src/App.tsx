import React, { useState, useEffect } from 'react';
import { 
  AssetItem, 
  DebtItem, 
  BankTransaction, 
  UserAccount, 
  FinancialHealthReport, 
  AssetCategory, 
  FuturePurchaseItem, 
  AppNavTab,
  BankCard
} from './types';
import { storageService } from './services/storage';
import { financialAIService } from './services/financialAI';
import { valuationEngine } from './services/valuation';
import { getCurrentPersianDateTime } from './utils/ownership';
import { LiquidGlassBackground } from './components/LiquidGlassBackground';
import { BottomNav } from './components/BottomNav';
import { MainScreen } from './components/MainScreen';
import { TransactionList } from './components/TransactionList';
import { FuturePurchasesTab } from './components/FuturePurchasesTab';
import { ProfileTab } from './components/ProfileTab';
import { FinancialCoach } from './components/FinancialCoach';
import { AddAssetModal } from './components/AddAssetModal';
import { AddDebtModal } from './components/AddDebtModal';
import { ReceiptScanModal } from './components/ReceiptScanModal';
import { SmsImportModal } from './components/SmsImportModal';
import { VercelDeployGuide } from './components/VercelDeployGuide';
import { PwaInstallGate } from './components/PwaInstallGate';
import { MonthlyIncomePromptModal } from './components/MonthlyIncomePromptModal';
import { DevTestBar } from './components/DevTestBar';
import { generateTestProfile, TestProfileId } from './data/testProfiles';
import { BANK_ACCOUNT_SUMMARY } from './data/accountInfo';
import { ArrowRight, Sparkles, Compass, Download, Smartphone } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppNavTab>('home');
  const [homeResetCounter, setHomeResetCounter] = useState(0);
  const [formationSignal, setFormationSignal] = useState(0);
  const [activeTestProfile, setActiveTestProfile] = useState<TestProfileId | null>(null);
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [debts, setDebts] = useState<DebtItem[]>([]);
  const [transactions, setTransactions] = useState<BankTransaction[]>([]);
  const [futurePurchases, setFuturePurchases] = useState<FuturePurchaseItem[]>([]);
  const [cards, setCards] = useState<BankCard[]>([]);
  const [user, setUser] = useState<UserAccount>(storageService.getUser());

  // مدال‌ها
  const [isAddAssetOpen, setIsAddAssetOpen] = useState(false);
  const [targetCategoryForAdd, setTargetCategoryForAdd] = useState<AssetCategory>('vehicle');
  const [isCategoryLocked, setIsCategoryLocked] = useState<boolean>(false);
  const [isAddDebtOpen, setIsAddDebtOpen] = useState(false);
  const [isReceiptScanOpen, setIsReceiptScanOpen] = useState(false);
  const [isSmsImportOpen, setIsSmsImportOpen] = useState(false);
  const [isVercelGuideOpen, setIsVercelGuideOpen] = useState(false);
  const [isInstallGateOpen, setIsInstallGateOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [dismissedIncomeIds, setDismissedIncomeIds] = useState<string[]>([]);
  const [timerTick, setTimerTick] = useState<number>(0);

  // تایمر دوره‌ای زنده برای بررسی سررسید ماهانه درآمدها
  useEffect(() => {
    const interval = setInterval(() => {
      setTimerTick(t => t + 1);
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    loadData();

    // شنود رویداد نصب استاندارد وب‌اپلیکیشن
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // بررسی اینکه آیا کاربر قبلاً اپ را نصب کرده یا در حالت وب باز کرده
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const isPwaParam = urlParams.get('source') === 'pwa' || urlParams.get('source') === 'ios_profile';
      const isStandalone = !!(
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true ||
        document.referrer.includes('android-app://') ||
        isPwaParam
      );

      const isBypassed = localStorage.getItem('abarpool_bypass_pwa') === 'true';

      // گیت نصب استاندارد ABARCORE از سطح index.html (abar-pwa-gate.js) اجرا می‌شود؛ پاپ‌آپ تکراری اول صفحه حذف شد.
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleBypassInstall = () => {
    setIsInstallGateOpen(false);
    try {
      localStorage.setItem('abarpool_bypass_pwa', 'true');
    } catch {}
  };

  const loadData = () => {
    setAssets(storageService.getAssets());
    setDebts(storageService.getDebts());
    setTransactions(storageService.getTransactions());
    setFuturePurchases(storageService.getFuturePurchases());
    setCards(storageService.getCards());
    setUser(storageService.getUser());
  };

  const financialReport: FinancialHealthReport = financialAIService.calculateFinancialReport(
    transactions,
    assets,
    debts
  );

  const handleAddAsset = (newAsset: Omit<AssetItem, 'id' | 'createdAt'> | AssetItem) => {
    const fullAsset: AssetItem = {
      ...newAsset,
      id: (newAsset as AssetItem).id || `asset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: (newAsset as AssetItem).createdAt || new Date().toISOString(),
    };
    const updated = storageService.addAsset(fullAsset);
    setAssets(updated);
  };

  const handleSelectTestProfile = (profileId: TestProfileId) => {
    const bundle = generateTestProfile(profileId);
    storageService.saveAssets(bundle.assets);
    storageService.saveDebts(bundle.debts);
    storageService.saveTransactions(bundle.transactions);
    storageService.saveFuturePurchases(bundle.futurePurchases);
    storageService.saveCards(bundle.cards);
    storageService.saveUser(bundle.user);
    setAssets(bundle.assets);
    setDebts(bundle.debts);
    setTransactions(bundle.transactions);
    setFuturePurchases(bundle.futurePurchases);
    setCards(bundle.cards);
    setUser(bundle.user);
    setActiveTestProfile(profileId);
    setFormationSignal((s) => s + 1);
  };

  const handleAddCard = (newCard: BankCard) => {
    const updated = storageService.addCard(newCard);
    setCards(updated);
  };

  const handleDeleteCard = (id: string) => {
    const updated = cards.filter((c) => c.id !== id);
    storageService.saveCards(updated);
    setCards(updated);
  };

  const handleUpdateAsset = (updatedAsset: AssetItem) => {
    const updated = storageService.updateAsset(updatedAsset);
    setAssets(updated);
  };

  const handleDeleteAsset = (id: string) => {
    const updated = storageService.deleteAsset(id);
    setAssets(updated);
  };

  const handleAddDebt = (newDebt: Omit<DebtItem, 'id'> | DebtItem) => {
    const fullDebt: DebtItem = {
      ...newDebt,
      id: (newDebt as DebtItem).id || `debt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    const updated = storageService.addDebt(fullDebt);
    setDebts(updated);
  };

  const handleAddTransaction = (newTx: BankTransaction) => {
    const updated = storageService.addTransaction(newTx);
    setTransactions(updated);
    if (newTx.balance !== undefined) {
      BANK_ACCOUNT_SUMMARY.currentBalance = newTx.balance;
      const updatedAssets = assets.map(a => {
        if (a.category === 'bank') {
          return { ...a, estimatedValue: newTx.balance };
        }
        return a;
      });
      storageService.saveAssets(updatedAssets);
      setAssets(updatedAssets);
    }
  };

  // مدیریت خریدهای آینده (۱۰۰ آینده زندگی)
  const handleAddFuturePurchase = (item: Omit<FuturePurchaseItem, 'id' | 'orderNumber' | 'createdAt'>) => {
    const updated = storageService.addFuturePurchase(item);
    setFuturePurchases(updated);
  };

  const handleUpdateFuturePurchase = (item: FuturePurchaseItem) => {
    const updated = storageService.updateFuturePurchase(item);
    setFuturePurchases(updated);
  };

  const handleDeleteFuturePurchase = (id: string) => {
    const updated = storageService.deleteFuturePurchase(id);
    setFuturePurchases(updated);
  };

  const handleToggleAchievedFuturePurchase = (id: string) => {
    const updated = storageService.toggleAchievedFuturePurchase(id);
    setFuturePurchases(updated);
  };

  // تبدیل هدف محقق شده به یک دارایی جدید واقعی در برنامه
  const handleConvertPurchaseToAsset = (purchase: FuturePurchaseItem) => {
    const assetCategoryMap: Record<string, AssetCategory> = {
      vehicle: 'vehicle',
      property: 'property',
      gold: 'gold',
      business: 'business',
      digital: 'other',
      lifestyle: 'other',
      home_comfort: 'property',
      debt_freedom: 'other',
      other: 'other',
    };

    const newAsset: AssetItem = {
      id: `asset-from-future-${Date.now()}`,
      name: purchase.title,
      category: assetCategoryMap[purchase.dimension] || 'other',
      estimatedValue: purchase.estimatedCost,
      purchasePrice: purchase.estimatedCost,
      purchaseDate: new Intl.DateTimeFormat('fa-IR-u-nu-latn').format(new Date()),
      note: `محقق شده از هدف خرید شماره #${purchase.orderNumber}: ${purchase.motivationNote || ''}`,
      createdAt: new Intl.DateTimeFormat('fa-IR-u-nu-latn').format(new Date()),
    };

    handleAddAsset(newAsset);
  };

  const handleSaveUser = (updatedUser: UserAccount) => {
    storageService.saveUser(updatedUser);
    setUser(updatedUser);
  };

  const handleOpenAddWithCategory = (cat: AssetCategory = 'vehicle', locked: boolean = false) => {
    setTargetCategoryForAdd(cat);
    setIsCategoryLocked(locked);
    setIsAddAssetOpen(true);
  };

  // بررسی درآمدهای ماهانه سررسید شده برای پیام تایید روی صفحه خانه
  const persianTodayParts = valuationEngine.getCurrentPersianParts();
  const pendingMonthlyIncomes = React.useMemo(() => {
    return valuationEngine
      .getPendingMonthlyIncomes(assets)
      .filter(a => !dismissedIncomeIds.includes(a.id));
  }, [assets, dismissedIncomeIds, timerTick]);

  // تایید کاربر برای اضافه شدن واریزی ثابت ماهانه به دارایی‌ها و دایره ثروت
  const handleConfirmMonthlyIncome = (incomeAsset: AssetItem, targetAssetId: string) => {
    const monthlyAmount = incomeAsset.monthlyPayout || 0;
    if (monthlyAmount <= 0) return;

    const nowText = getCurrentPersianDateTime();
    const yearMonthKey = persianTodayParts.yearMonthKey;
    const isSelfTarget = !targetAssetId || targetAssetId === '__self__' || targetAssetId === incomeAsset.id;
    const targetObj = isSelfTarget ? incomeAsset : assets.find(a => a.id === targetAssetId);
    const targetName = targetObj ? targetObj.name : incomeAsset.name;

    const updatedAssets = assets.map((a) => {
      if (a.id === incomeAsset.id) {
        const newLog = {
          id: `inc-${Date.now()}`,
          yearMonth: yearMonthKey,
          amount: monthlyAmount,
          confirmedAt: nowText,
          targetAssetName: targetName,
          status: 'confirmed' as const,
        };
        return {
          ...a,
          estimatedValue: isSelfTarget ? (a.estimatedValue || 0) + monthlyAmount : a.estimatedValue,
          lastConfirmedYearMonth: yearMonthKey,
          targetDepositAssetId: targetAssetId,
          incomeLogs: [newLog, ...(a.incomeLogs || [])],
        };
      }
      if (!isSelfTarget && a.id === targetAssetId) {
        return {
          ...a,
          estimatedValue: (a.estimatedValue || 0) + monthlyAmount,
        };
      }
      return a;
    });

    storageService.saveAssets(updatedAssets);
    setAssets(updatedAssets);

    // ثبت واریز در لیست تراکنش‌ها برای همگامی کامل صورتحساب و هوش مالی
    const newTx: BankTransaction = {
      id: `tx-inc-${Date.now()}`,
      rowNumber: transactions.length + 1,
      date: nowText,
      shamsiYear: String(persianTodayParts.year),
      shamsiMonth: String(persianTodayParts.month).padStart(2, '0'),
      description: `واریز تاییدشده درآمد ماهانه: ${incomeAsset.name}`,
      transactionType: 'واریز درآمد ماهانه',
      deposit: monthlyAmount,
      withdrawal: 0,
      balance: BANK_ACCOUNT_SUMMARY.currentBalance + (targetObj?.category === 'bank' ? monthlyAmount : 0),
      docNumber: String(Date.now()).slice(-10),
      counterpartyName: incomeAsset.businessName || incomeAsset.name,
      categoryLabel: 'درآمد و واریزی',
    };
    const updatedTxs = storageService.addTransaction(newTx);
    setTransactions(updatedTxs);
  };

  // رد کردن واریز این ماه (در ماه جاری دیگر نمایش داده نمی‌شود)
  const handleSkipMonthlyIncome = (incomeAsset: AssetItem) => {
    const nowText = getCurrentPersianDateTime();
    const yearMonthKey = persianTodayParts.yearMonthKey;
    const updatedAssets = assets.map((a) => {
      if (a.id === incomeAsset.id) {
        const newLog = {
          id: `inc-skip-${Date.now()}`,
          yearMonth: yearMonthKey,
          amount: incomeAsset.monthlyPayout || 0,
          confirmedAt: nowText,
          targetAssetName: 'رد شده برای این ماه',
          status: 'skipped' as const,
        };
        return {
          ...a,
          lastConfirmedYearMonth: yearMonthKey,
          incomeLogs: [newLog, ...(a.incomeLogs || [])],
        };
      }
      return a;
    });
    storageService.saveAssets(updatedAssets);
    setAssets(updatedAssets);
  };

  const currentTabTitle =
    activeTab === 'home'
      ? 'دایره ثروت'
      : activeTab === 'future'
        ? 'اهداف و خریدهای آینده'
        : activeTab === 'transactions'
          ? 'صورتحساب و گردش حساب'
          : activeTab === 'coach'
            ? 'کوچ هوش مالی'
            : 'پروفایل';

  return (
    <div
      className={`relative max-w-[430px] mx-auto w-full text-slate-100 flex flex-col justify-between selection:bg-indigo-500 selection:text-white ${
        activeTab === 'home' ? 'h-[100dvh] overflow-hidden' : 'min-h-[100dvh] overflow-x-hidden'
      }`}
    >
      
      {/* پس‌زمینه شیشه‌ای مایع متحرک اورورا */}
      <LiquidGlassBackground />

      {/* نوار تست افقی بالای صفحه (فقط در محیط توسعه محلی - در Vercel پنهان است) */}
      <DevTestBar
        activeProfile={activeTestProfile}
        onSelectProfile={handleSelectTestProfile}
      />

      {/* هدر مینیمال: فقط تیتر صفحه */}
      <header className="sticky top-0 z-40 w-full px-4 py-2.5 bg-[#060913]/70 backdrop-blur-xl border-b border-white/10">
        <div className="flex items-center justify-center">
          <h1 className="font-extrabold text-white text-sm tracking-tight">{currentTabTitle}</h1>
        </div>
      </header>

      {/* محتوای صفحات */}
      <main
        className={`flex-1 w-full px-2.5 ${
          activeTab === 'home' ? 'pt-1 pb-[76px] overflow-hidden flex flex-col justify-between' : 'pt-3 pb-28'
        }`}
      >
        
        {/* تب‌های پنج‌گانه اصلی برنامه متصل به Navigation Bar */}
        <>
          {/* تب دایره ثروت (مرکز) */}
          {activeTab === 'home' && (
            <div className="flex-1 flex flex-col justify-between min-h-0 overflow-hidden">
              <div className="flex-1 min-h-0">
                <MainScreen
                  assets={assets}
                  transactions={transactions}
                  debts={debts}
                  futureCount={futurePurchases.length}
                  resetSignal={homeResetCounter}
                  formationSignal={formationSignal}
                  onOpenAddAsset={(cat, locked) => handleOpenAddWithCategory(cat || 'vehicle', locked !== undefined ? locked : Boolean(cat))}
                  onOpenAddDebt={() => setIsAddDebtOpen(true)}
                  onOpenCoach={() => setActiveTab('coach')}
                  onUpdateAsset={handleUpdateAsset}
                  onDeleteAsset={handleDeleteAsset}
                  onNavigateTab={(tab) => setActiveTab(tab)}
                />
              </div>

              {/* سررسید درآمد ماهانه بالای نویگیشن بار و زیر دایره بدون همپوشانی */}
              {!isInstallGateOpen && pendingMonthlyIncomes.length > 0 && (
                <MonthlyIncomePromptModal
                  pendingIncomes={pendingMonthlyIncomes}
                  allAssets={assets}
                  currentYearMonth={persianTodayParts.yearMonthKey}
                  onConfirm={handleConfirmMonthlyIncome}
                  onSkipMonth={handleSkipMonthlyIncome}
                  onDismissSession={(id) => setDismissedIncomeIds(prev => [...prev, id])}
                />
              )}
            </div>
          )}

          {/* تب خریدهای آینده زندگی */}
          {activeTab === 'future' && (
            <FuturePurchasesTab
              futurePurchases={futurePurchases}
              assets={assets}
              onAddPurchase={handleAddFuturePurchase}
              onUpdatePurchase={handleUpdateFuturePurchase}
              onDeletePurchase={handleDeleteFuturePurchase}
              onToggleAchieved={handleToggleAchievedFuturePurchase}
              onConvertToAsset={handleConvertPurchaseToAsset}
              onBack={() => setActiveTab('home')}
            />
          )}

          {/* تب صورتحساب و تراکنش‌های بانکی */}
          {activeTab === 'transactions' && (
            <div className="space-y-3 animate-fadeIn">
              <TransactionList
                transactions={transactions}
                cards={cards}
                ownerName={user.name}
                onAddNew={() => handleOpenAddWithCategory('bank')}
                onOpenSms={() => setIsSmsImportOpen(true)}
                onAddCard={handleAddCard}
                onDeleteCard={handleDeleteCard}
              />
            </div>
          )}

          {/* تب هوش و کوچ مالی */}
          {activeTab === 'coach' && (
            <div className="space-y-3.5 animate-fadeIn">
              <FinancialCoach 
                report={financialReport}
                onClose={() => setActiveTab('home')}
              />
            </div>
          )}

          {/* تب پروفایل و کارت‌های بانکی */}
          {activeTab === 'profile' && (
            <div className="space-y-3 animate-fadeIn">
              <ProfileTab
                user={user}
                onSaveUser={handleSaveUser}
                onOpenVercelGuide={() => setIsVercelGuideOpen(true)}
                onOpenInstallModal={() => setIsInstallGateOpen(true)}
                onRefreshData={loadData}
                onBack={() => setActiveTab('home')}
              />
            </div>
          )}
        </>

      </main>

      {/* نوار ناوبری پایین مایع شیشه‌ای ۵ تایی فوق مدرن و بدون باگ */}
      <BottomNav
        activeTab={activeTab}
        onChangeTab={(tab) => {
          if (tab === 'home') {
            setHomeResetCounter(c => c + 1);
          }
          setActiveTab(tab);
        }}
        futureCount={futurePurchases.length}
      />

      {/* مدال‌های هوشمند با تم‌های رنگی داینامیک */}
      <AddAssetModal
        isOpen={isAddAssetOpen}
        onClose={() => setIsAddAssetOpen(false)}
        onAdd={handleAddAsset}
        onAddFuturePurchase={handleAddFuturePurchase}
        onAddDebt={handleAddDebt}
        onBatchComplete={() => setFormationSignal((s) => s + 1)}
        existingAssets={assets}
        defaultCategory={targetCategoryForAdd}
        isCategoryLocked={isCategoryLocked}
      />

      <AddDebtModal
        isOpen={isAddDebtOpen}
        onClose={() => setIsAddDebtOpen(false)}
        onAdd={handleAddDebt}
      />

      <ReceiptScanModal
        isOpen={isReceiptScanOpen}
        onClose={() => setIsReceiptScanOpen(false)}
        onAddTransaction={handleAddTransaction}
        currentBalance={BANK_ACCOUNT_SUMMARY.currentBalance}
      />

      <SmsImportModal
        isOpen={isSmsImportOpen}
        onClose={() => setIsSmsImportOpen(false)}
        onAddTransaction={handleAddTransaction}
        currentBalance={BANK_ACCOUNT_SUMMARY.currentBalance}
      />

      <VercelDeployGuide
        isOpen={isVercelGuideOpen}
        onClose={() => setIsVercelGuideOpen(false)}
      />

      {/* پنجره مدرن دانلود و نصب اپلیکیشن هماهنگ با اکوسیستم ابرول و ابارتیک */}
      {isInstallGateOpen && (
        <PwaInstallGate
          onBypass={handleBypassInstall}
          deferredPrompt={deferredPrompt}
        />
      )}

    </div>
  );
};

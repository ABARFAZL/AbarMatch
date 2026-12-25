import { AssetItem, DebtItem, BankTransaction, UserAccount, BankCard, FuturePurchaseItem } from '../types';
import { cloudSyncService } from './supabase';

const ASSETS_KEY = 'abarul_modir_mali_assets_v1';
const DEBTS_KEY = 'abarul_modir_mali_debts_v1';
const TRANSACTIONS_KEY = 'abarul_modir_mali_transactions_v1';
const USER_KEY = 'abarul_modir_mali_user_v1';
const CARDS_KEY = 'abarul_modir_mali_cards_v1';
const FUTURE_PURCHASES_KEY = 'abarul_modir_mali_future_purchases_v1';

const CLOUD_DB_URL = 'https://abar-auth-core-bot.vercel.app/api/cloud-db';

function syncPoolToCloud(): void {
  try {
    const rawUser = localStorage.getItem(USER_KEY);
    const parsedUser = rawUser ? JSON.parse(rawUser) : null;
    const tgId = parsedUser?.telegramId || parsedUser?.telegram_id || '';
    if (!tgId) return;
    const snapshot = {
      assets: JSON.parse(localStorage.getItem(ASSETS_KEY) || '[]'),
      debts: JSON.parse(localStorage.getItem(DEBTS_KEY) || '[]'),
      transactions: JSON.parse(localStorage.getItem(TRANSACTIONS_KEY) || '[]'),
      cards: JSON.parse(localStorage.getItem(CARDS_KEY) || '[]'),
      futurePurchases: JSON.parse(localStorage.getItem(FUTURE_PURCHASES_KEY) || '[]'),
      user: parsedUser,
    };
    fetch(CLOUD_DB_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ app_id: 'abarpool', telegram_id: tgId, data: snapshot }),
    }).catch(() => {});
  } catch {}
}

export const INITIAL_BANK_CARDS: BankCard[] = [];

export const storageService = {
  // دارایی‌ها (دیتابیس خالی اولیه برای هر کاربر جدید)
  getAssets(): AssetItem[] {
    const data = localStorage.getItem(ASSETS_KEY);
    if (!data) {
      localStorage.setItem(ASSETS_KEY, JSON.stringify([]));
      return [];
    }
    try {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveAssets(assets: AssetItem[]): void {
    localStorage.setItem(ASSETS_KEY, JSON.stringify(assets));
    syncPoolToCloud();
  },

  addAsset(asset: AssetItem): AssetItem[] {
    const list = this.getAssets();
    const updated = [asset, ...list];
    this.saveAssets(updated);
    return updated;
  },

  updateAsset(updatedAsset: AssetItem): AssetItem[] {
    const list = this.getAssets();
    const exists = list.some(a => a.id === updatedAsset.id);
    const updated = exists
      ? list.map(a => (a.id === updatedAsset.id ? updatedAsset : a))
      : [updatedAsset, ...list];
    this.saveAssets(updated);
    return updated;
  },

  deleteAsset(id: string): AssetItem[] {
    const list = this.getAssets().filter(a => a.id !== id);
    this.saveAssets(list);
    return list;
  },

  // بدهی‌ها (دیتابیس خالی اولیه)
  getDebts(): DebtItem[] {
    const data = localStorage.getItem(DEBTS_KEY);
    if (!data) {
      localStorage.setItem(DEBTS_KEY, JSON.stringify([]));
      return [];
    }
    try {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveDebts(debts: DebtItem[]): void {
    localStorage.setItem(DEBTS_KEY, JSON.stringify(debts));
    syncPoolToCloud();
  },

  addDebt(debt: DebtItem): DebtItem[] {
    const list = this.getDebts();
    const updated = [debt, ...list];
    this.saveDebts(updated);
    return updated;
  },

  deleteDebt(id: string): DebtItem[] {
    const list = this.getDebts().filter(d => d.id !== id);
    this.saveDebts(list);
    return list;
  },

  toggleDebtPaid(id: string): DebtItem[] {
    const list = this.getDebts().map(d => {
      if (d.id === id) {
        return { ...d, isPaid: !d.isPaid };
      }
      return d;
    });
    this.saveDebts(list);
    return list;
  },

  // تراکنش‌ها (دیتابیس خالی اولیه)
  getTransactions(): BankTransaction[] {
    const data = localStorage.getItem(TRANSACTIONS_KEY);
    if (!data) {
      localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify([]));
      return [];
    }
    try {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveTransactions(txs: BankTransaction[]): void {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(txs));
    syncPoolToCloud();
  },

  addTransaction(tx: BankTransaction): BankTransaction[] {
    const list = this.getTransactions();
    const updated = [tx, ...list];
    this.saveTransactions(updated);
    return updated;
  },

  // حساب کاربر (بدون اطلاعات نمونه)
  getUser(): UserAccount {
    const emptyUser: UserAccount = {
      name: 'کاربر ABARPOOL',
      phone: '',
      sheba: '',
      accountNumber: '',
      branchCity: '',
      openDate: '',
      isAuthenticated: false,
      isBiometricActive: false,
    };
    const data = localStorage.getItem(USER_KEY);
    if (!data) {
      localStorage.setItem(USER_KEY, JSON.stringify(emptyUser));
      return emptyUser;
    }
    try {
      return JSON.parse(data);
    } catch {
      return emptyUser;
    }
  },

  saveUser(user: UserAccount): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    syncPoolToCloud();
  },

  // کارت‌ها و حساب‌های بانکی متصل (دیتابیس خالی اولیه)
  getCards(): BankCard[] {
    const data = localStorage.getItem(CARDS_KEY);
    if (!data) {
      localStorage.setItem(CARDS_KEY, JSON.stringify([]));
      return [];
    }
    try {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveCards(cards: BankCard[]): void {
    localStorage.setItem(CARDS_KEY, JSON.stringify(cards));
    syncPoolToCloud();
  },

  addCard(card: BankCard): BankCard[] {
    const list = this.getCards();
    const updated = [card, ...list];
    this.saveCards(updated);
    return updated;
  },

  updateCard(updatedCard: BankCard): BankCard[] {
    const list = this.getCards();
    const updated = list.map(c => c.id === updatedCard.id ? updatedCard : c);
    this.saveCards(updated);
    return updated;
  },

  deleteCard(cardId: string): BankCard[] {
    const list = this.getCards();
    const remaining = list.filter(c => c.id !== cardId);
    this.saveCards(remaining);
    return remaining;
  },

  setDefaultCard(cardId: string): BankCard[] {
    return this.getCards();
  },

  updateCardImage(cardId: string, imageBase64: string): BankCard[] {
    const list = this.getCards();
    const updated = list.map(c => {
      if (c.id === cardId) {
        return { ...c, cardCustomImage: imageBase64 };
      }
      return c;
    });
    this.saveCards(updated);
    return updated;
  },

  renameCard(cardId: string, customName: string): BankCard[] {
    const list = this.getCards();
    const updated = list.map(c => c.id === cardId ? { ...c, customName } : c);
    this.saveCards(updated);
    return updated;
  },

  // خریدهای آینده (دیتابیس خالی اولیه)
  getFuturePurchases(): FuturePurchaseItem[] {
    const data = localStorage.getItem(FUTURE_PURCHASES_KEY);
    if (!data) {
      localStorage.setItem(FUTURE_PURCHASES_KEY, JSON.stringify([]));
      return [];
    }
    try {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveFuturePurchases(items: FuturePurchaseItem[]): void {
    localStorage.setItem(FUTURE_PURCHASES_KEY, JSON.stringify(items));
    syncPoolToCloud();
  },

  addFuturePurchase(item: Omit<FuturePurchaseItem, 'id' | 'orderNumber' | 'createdAt'>): FuturePurchaseItem[] {
    const list = this.getFuturePurchases();
    // پیدا کردن اولین شماره خالی بین ۱ تا ۱۰۰ یا بعد از بزرگترین شماره
    const existingOrders = new Set(list.map(p => p.orderNumber));
    let nextOrder = 1;
    for (let i = 1; i <= 100; i++) {
      if (!existingOrders.has(i)) {
        nextOrder = i;
        break;
      }
    }
    if (nextOrder > 100) {
      nextOrder = list.length + 1;
    }

    const newItem: FuturePurchaseItem = {
      ...item,
      id: `future-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      orderNumber: nextOrder,
      createdAt: new Intl.DateTimeFormat('fa-IR-u-nu-latn', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(new Date()).replace(/\//g, '/'),
    };

    const updated = [...list, newItem].sort((a, b) => a.orderNumber - b.orderNumber);
    this.saveFuturePurchases(updated);
    return updated;
  },

  updateFuturePurchase(updatedItem: FuturePurchaseItem): FuturePurchaseItem[] {
    const list = this.getFuturePurchases();
    const updated = list.map(item => item.id === updatedItem.id ? updatedItem : item);
    this.saveFuturePurchases(updated);
    return updated;
  },

  deleteFuturePurchase(id: string): FuturePurchaseItem[] {
    const list = this.getFuturePurchases();
    const updated = list.filter(item => item.id !== id);
    this.saveFuturePurchases(updated);
    return updated;
  },

  toggleAchievedFuturePurchase(id: string): FuturePurchaseItem[] {
    const list = this.getFuturePurchases();
    const nowPersian = new Intl.DateTimeFormat('fa-IR-u-nu-latn', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date()).replace(/\//g, '/');

    const updated = list.map(item => {
      if (item.id === id) {
        const nextAchieved = !item.isAchieved;
        return {
          ...item,
          isAchieved: nextAchieved,
          status: nextAchieved ? ('achieved' as const) : ('saving' as const),
          achievedDate: nextAchieved ? nowPersian : undefined,
        };
      }
      return item;
    });
    this.saveFuturePurchases(updated);
    return updated;
  },

  // خروجی و پشتیبان‌گیری
  exportAllData(): string {
    return JSON.stringify({
      version: '1.2',
      exportedAt: new Date().toISOString(),
      user: this.getUser(),
      cards: this.getCards(),
      assets: this.getAssets(),
      debts: this.getDebts(),
      futurePurchases: this.getFuturePurchases(),
      transactions: this.getTransactions(),
    }, null, 2);
  },

  // بازیابی اطلاعات
  importBackupData(jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.assets) this.saveAssets(parsed.assets);
      if (parsed.debts) this.saveDebts(parsed.debts);
      if (parsed.futurePurchases) this.saveFuturePurchases(parsed.futurePurchases);
      if (parsed.transactions) this.saveTransactions(parsed.transactions);
      if (parsed.user) this.saveUser(parsed.user);
      if (parsed.cards) this.saveCards(parsed.cards);
      return true;
    } catch {
      return false;
    }
  },

  // بازنشانی به داده‌های اولیه
  resetToDefault(): void {
    localStorage.removeItem(ASSETS_KEY);
    localStorage.removeItem(DEBTS_KEY);
    localStorage.removeItem(TRANSACTIONS_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(CARDS_KEY);
    localStorage.removeItem(FUTURE_PURCHASES_KEY);
  },

  // دریافت تمام داده‌ها برای ارسال به سرور اکوسیستم
  getAllDataPayload() {
    return {
      assets: this.getAssets(),
      debts: this.getDebts(),
      cards: this.getCards(),
      transactions: this.getTransactions(),
      futurePurchases: this.getFuturePurchases(),
      user: this.getUser(),
    };
  },

  // اعمال داده‌های دریافتی از سرور اکوسیستم
  applyCloudPayload(payload: any) {
    if (!payload) return;
    if (payload.assets) this.saveAssets(payload.assets);
    if (payload.debts) this.saveDebts(payload.debts);
    if (payload.cards) this.saveCards(payload.cards);
    if (payload.transactions) this.saveTransactions(payload.transactions);
    if (payload.futurePurchases) this.saveFuturePurchases(payload.futurePurchases);
    if (payload.user) {
      const currentUser = this.getUser();
      this.saveUser({
        ...currentUser,
        ...payload.user,
        isCloudSynced: true,
      });
    }
  },

  // همگام‌سازی خودکار و دوطرفه با پایگاه داده اکوسیستم
  async syncWithCloud(userId: string): Promise<boolean> {
    try {
      // ۱. ابتدا بررسی اطلاعات موجود در سرور
      const remoteData = await cloudSyncService.fetchUserData(userId);
      if (remoteData) {
        this.applyCloudPayload(remoteData);
      } else {
        // اگر هنوز در سرور دیتایی ثبت نشده بود، داده‌های فعلی به سرور آپلود شوند
        const localPayload = this.getAllDataPayload();
        await cloudSyncService.saveUserData(userId, localPayload);
      }
      return true;
    } catch (e) {
      console.warn('همگام‌سازی ابری با خطا مواجه شد:', e);
      return false;
    }
  }
};

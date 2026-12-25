import { createClient, SupabaseClient, User } from '@supabase/supabase-js';

// نشانی پایگاه داده متمرکز و کلید مشترک اکوسیستم ابارول و ابرتیک
const SUPABASE_URL = 'https://vamtuzqaijhmedjnswjv.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_awJyXYHRNc2EKPy_MoZbuA_lqpGYDHP';

export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export interface AuthUserState {
  id: string;
  email: string;
  name?: string;
  telegramId?: string;
  username?: string;
  phone?: string;
  avatarUrl?: string;
  sessionToken?: string;
  createdAt?: string;
}

const ABARPOOL_AUTH_KEY = 'abarpool_abarauth_session_v1';

export const authService = {
  // دریافت کاربر فعلی (اولویت با نشست رسمی ABARAUTH)
  async getCurrentUser(): Promise<AuthUserState | null> {
    try {
      const rawAbar = localStorage.getItem(ABARPOOL_AUTH_KEY);
      if (rawAbar) {
        const parsed = JSON.parse(rawAbar);
        if (parsed && (parsed.telegramId || parsed.id)) return parsed as AuthUserState;
      }
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error || !session?.user) return null;
      
      const user = session.user;
      return {
        id: user.id,
        email: user.email || '',
        name: user.user_metadata?.name || user.email?.split('@')[0] || 'کاربر اکوسیستم',
        createdAt: user.created_at,
      };
    } catch (err) {
      console.warn('خطا در دریافت نشست کاربر:', err);
      return null;
    }
  },

  // ورود با ایمیل و کلمه عبور مشترک اکوسیستم ابارول
  async signIn(email: string, password: string): Promise<{ success: boolean; user?: AuthUserState; error?: string }> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data.user) {
        return {
          success: true,
          user: {
            id: data.user.id,
            email: data.user.email || '',
            name: data.user.user_metadata?.name || data.user.email?.split('@')[0],
            createdAt: data.user.created_at,
          },
        };
      }

      return { success: false, error: 'اطلاعات کاربری یافت نشد' };
    } catch (err: any) {
      return { success: false, error: err.message || 'خطا در برقراری ارتباط با سرور مرکزی' };
    }
  },

  // ثبت‌نام حساب جدید در اکوسیستم یکپارچه
  async signUp(email: string, password: string, name?: string): Promise<{ success: boolean; user?: AuthUserState; error?: string }> {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: {
            name: name || email.split('@')[0],
            source_app: 'abarpool',
          },
        },
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data.user) {
        return {
          success: true,
          user: {
            id: data.user.id,
            email: data.user.email || '',
            name: name || data.user.email?.split('@')[0],
            createdAt: data.user.created_at,
          },
        };
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'خطا در ثبت‌نام اکانت جدید' };
    }
  },

  // خروج از حساب
  async signOut(): Promise<void> {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('خطا در خروج از حساب:', err);
    }
  },

  // شنونده تغییر وضعیت ورود و خروج
  onAuthStateChange(callback: (user: AuthUserState | null) => void) {
    return supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        callback({
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0],
          createdAt: session.user.created_at,
        });
      } else {
        callback(null);
      }
    });
  },
};

// سرویس همگام‌سازی ابری داده‌های مالی در اکوسیستم ابارول
export const cloudSyncService = {
  // بارگذاری داده‌های مالی کاربر از فضای ابری
  async fetchUserData(userId: string) {
    try {
      const { data, error } = await supabase
        .from('abarpool_user_data')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.warn('اطلاعات ذخیره شده ابری یافت نشد یا جدول هنوز در دسترس نیست:', error);
        return null;
      }
      return data?.payload || null;
    } catch (e) {
      console.warn('خطا در خواندن داده‌های ابری:', e);
      return null;
    }
  },

  // ذخیره و همگام‌سازی دارایی‌ها، کارت‌ها و تراکنش‌ها در فضای ابری
  async saveUserData(userId: string, payload: any) {
    try {
      const { error } = await supabase
        .from('abarpool_user_data')
        .upsert({
          user_id: userId,
          payload: payload,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id' });

      if (error) {
        console.warn('ذخیره محلی فعال است، خطا در همگام‌سازی ابری:', error);
        return false;
      }
      return true;
    } catch (e) {
      console.warn('خطا در ذخیره ابری:', e);
      return false;
    }
  },
};

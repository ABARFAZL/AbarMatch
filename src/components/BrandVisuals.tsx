import React from 'react';
import { VehicleType } from '../types';

// لوگوی رسمی دیوار (طاق دروازه به رنگ زرشکی/قرمز دیوار)
export const DivarLogo: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-label="لوگوی دیوار">
    <rect x="2" y="2" width="28" height="28" rx="8" fill="#A62626" />
    <path
      d="M9.5 23V13.5C9.5 9.91015 12.4101 7 16 7C19.5899 7 22.5 9.91015 22.5 13.5V23H18.8V14.2C18.8 12.4327 17.5464 11 16 11C14.4536 11 13.2 12.4327 13.2 14.2V23H9.5Z"
      fill="#FFFFFF"
    />
    <rect x="14.2" y="15.5" width="3.6" height="7.5" rx="1.2" fill="#FFD6D6" />
  </svg>
);

// لوگوی برند اختصاصی خودرو و موتور
export const VehicleBrandLogo: React.FC<{
  name?: string;
  brand?: string;
  className?: string;
  color?: string;
}> = ({ name = '', brand = '', className = 'w-4 h-4', color = 'currentColor' }) => {
  const txt = `${brand} ${name}`.toLowerCase();

  // ایران‌خودرو / پژو / دنا / تارا
  if (
    txt.includes('ایران') ||
    txt.includes('پژو') ||
    txt.includes('دنا') ||
    txt.includes('تارا') ||
    txt.includes('هایما') ||
    txt.includes('پارس') ||
    txt.includes('ikco')
  ) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className}>
        <circle cx="12" cy="12" r="9.5" stroke={color} strokeWidth="1.8" />
        <path
          d="M12 6.5C13.8 8.2 14.6 10.1 13.6 12.4C15 13.1 15.6 15.2 14 17.2H10C8.8 15.2 9.2 13.2 10.6 12.1C9.5 10.2 10.2 8 12 6.5Z"
          fill={color}
        />
      </svg>
    );
  }

  // سایپا / شاهین / کوییک / ساینا
  if (txt.includes('سایپا') || txt.includes('شاهین') || txt.includes('کوییک') || txt.includes('ساینا')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className}>
        <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" stroke={color} strokeWidth="1.8" />
        <path d="M12 7L15.5 12L12 17L8.5 12L12 7Z" fill={color} />
      </svg>
    );
  }

  // مدیران خودرو / فونیکس / ام‌وی‌ام / تیگو
  if (txt.includes('مدیران') || txt.includes('فونیکس') || txt.includes('تیگو') || txt.includes('ام‌وی‌ام')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className}>
        <ellipse cx="12" cy="12" rx="9.5" ry="6.5" stroke={color} strokeWidth="1.8" />
        <path d="M7.5 15L12 7.5L16.5 15" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  // بهمن موتور / فیدلیتی / دیگنیتی
  if (txt.includes('بهمن') || txt.includes('فیدلیتی') || txt.includes('دیگنیتی') || txt.includes('مزدا')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className}>
        <ellipse cx="12" cy="12" rx="9.5" ry="6.5" stroke={color} strokeWidth="1.8" />
        <path d="M5.5 10.5C8.5 13 15.5 13 18.5 10.5L12 15.5L5.5 10.5Z" fill={color} />
      </svg>
    );
  }

  // هیوندای
  if (txt.includes('هیوندای') || txt.includes('سانتافه') || txt.includes('توسان') || txt.includes('hyundai')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className}>
        <ellipse cx="12" cy="12" rx="9.5" ry="6" stroke={color} strokeWidth="1.8" />
        <path d="M8.5 15.5L10.5 8.5M15.5 8.5L13.5 15.5M9.5 12.2H14.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  // کیا
  if (txt.includes('کیا') || txt.includes('اپتیما') || txt.includes('اسپورتیج') || txt.includes('kia')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className}>
        <path d="M4.5 15.5V8.5L9.5 12L4.5 15.5ZM11.5 8.5V15.5M14.5 15.5L17.5 8.5L20 15.5" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  // تویوتا
  if (txt.includes('تویوتا') || txt.includes('toyota')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className}>
        <ellipse cx="12" cy="12" rx="9.5" ry="6.5" stroke={color} strokeWidth="1.6" />
        <ellipse cx="12" cy="12" rx="3" ry="6.2" stroke={color} strokeWidth="1.4" />
        <ellipse cx="12" cy="9.5" rx="6.5" ry="2.2" stroke={color} strokeWidth="1.4" />
      </svg>
    );
  }

  // بنز
  if (txt.includes('بنز') || txt.includes('benz')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className}>
        <circle cx="12" cy="12" r="9.5" stroke={color} strokeWidth="1.7" />
        <path d="M12 2.8V12M12 12L4.8 17.5M12 12L19.2 17.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  // بی‌ام‌و
  if (txt.includes('بی‌ام‌و') || txt.includes('bmw')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className}>
        <circle cx="12" cy="12" r="9.5" stroke={color} strokeWidth="1.8" />
        <path d="M12 5.5V18.5M5.5 12H18.5" stroke={color} strokeWidth="1.4" />
        <path d="M12 12H5.5A6.5 6.5 0 0 1 12 5.5V12ZM12 12H18.5A6.5 6.5 0 0 1 12 18.5V12Z" fill={color} fillOpacity="0.85" />
      </svg>
    );
  }

  // وسپا / کویر / یاماها / هوندا / موتور
  if (txt.includes('یاماها') || txt.includes('yamaha')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className}>
        <circle cx="12" cy="12" r="9.2" stroke={color} strokeWidth="1.7" />
        <path d="M12 5V16M7 15.5L16.5 8.5M17 15.5L7.5 8.5" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }

  if (txt.includes('هوندا') || txt.includes('وسپا') || txt.includes('کویر') || txt.includes('بنلی') || txt.includes('پالس')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className}>
        <path
          d="M4 15.5C6.5 9.5 11.5 7 19.5 7.5C17 10.5 14 11.5 9.5 12C13 13 16 14 18.5 16.5C13 17 8 16.5 4 15.5Z"
          fill={color}
        />
      </svg>
    );
  }

  // نشان پیش‌فرض برند وسیله نقلیه (سپر مدال مدرن)
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M12 3L19.5 6.5V12C19.5 16.4 16.3 19.9 12 21C7.7 19.9 4.5 16.4 4.5 12V6.5L12 3Z" stroke={color} strokeWidth="1.8" />
      <path d="M8.5 12.5L12 8.5L15.5 12.5L12 16L8.5 12.5Z" fill={color} />
    </svg>
  );
};

// تصویر نمای تمام‌رخ محصول (از روبرو) در هدر صفحه جزئیات خودرو و موتور
export const VehicleFrontShowcase: React.FC<{
  name: string;
  brand?: string;
  vehicleType?: VehicleType;
  accentColor?: string;
}> = ({ name, brand, vehicleType, accentColor = '#38bdf8' }) => {
  const isMotor = Boolean(vehicleType?.startsWith('motor_'));
  const isSuv =
    vehicleType === 'car_suv' ||
    vehicleType === 'car_commercial' ||
    name.includes('فونیکس') ||
    name.includes('تیگو') ||
    name.includes('فیدلیتی') ||
    name.includes('هایما') ||
    name.includes('سانتافه');

  return (
    <div
      className="relative w-full h-32 rounded-2xl overflow-hidden border border-white/15 flex items-center justify-center bg-[#050914]"
      style={{
        background: `radial-gradient(ellipse at 50% 25%, ${accentColor}30 0%, rgba(5,9,20,0.95) 72%)`,
      }}
    >
      {/* کف‌سازی نورانی نمایشگاه زیر خودرو */}
      <div
        className="absolute bottom-2 w-4/5 h-3 rounded-full blur-md opacity-60 pointer-events-none"
        style={{ backgroundColor: accentColor }}
      />

      {isMotor ? (
        /* نمای تمام‌رخ موتورسیکلت / اسکوتر از روبرو */
        <svg viewBox="0 0 200 120" className="w-44 h-28 drop-shadow-[0_10px_18px_rgba(0,0,0,0.85)]">
          {/* تایر جلو */}
          <rect x="87" y="64" width="26" height="46" rx="11" fill="#111827" stroke="#334155" strokeWidth="2" />
          <rect x="93" y="72" width="14" height="30" rx="6" fill="#020617" />
          {/* دوشاخ و فرمان */}
          <path d="M62 28L82 34L118 34L138 28" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" fill="none" />
          <ellipse cx="62" cy="24" rx="8" ry="4" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
          <ellipse cx="138" cy="24" rx="8" ry="4" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
          {/* بدنه سپر جلو */}
          <path
            d="M78 36C74 48 76 68 85 78H115C124 68 126 48 122 36C110 30 90 30 78 36Z"
            fill="#1e293b"
            stroke={accentColor}
            strokeWidth="2"
          />
          {/* شیشه بادگیر */}
          <path d="M84 35C88 18 112 18 116 35Z" fill={accentColor} fillOpacity="0.22" stroke={accentColor} strokeOpacity="0.5" strokeWidth="1.2" />
          {/* چراغ جلو درخشان */}
          <ellipse cx="100" cy="48" rx="13" ry="8" fill="#ffffff" style={{ filter: `drop-shadow(0 0 10px ${accentColor})` }} />
          <ellipse cx="100" cy="48" rx="8" ry="4.5" fill={accentColor} fillOpacity="0.5" />
        </svg>
      ) : (
        /* نمای تمام‌رخ خودرو (سدان یا شاسی‌بلند) از روبرو */
        <svg viewBox="0 0 260 120" className="w-56 h-28 drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)]">
          {/* سایه و تایرها */}
          <rect x="34" y={isSuv ? 76 : 80} width="26" height="28" rx="6" fill="#090d16" stroke="#1e293b" strokeWidth="1.5" />
          <rect x="200" y={isSuv ? 76 : 80} width="26" height="28" rx="6" fill="#090d16" stroke="#1e293b" strokeWidth="1.5" />
          {/* آینه‌های بغل */}
          <path d={isSuv ? 'M32 45L46 47L46 53L32 51Z' : 'M35 49L49 51L49 56L35 54Z'} fill="#1e293b" stroke={accentColor} strokeWidth="1.2" />
          <path d={isSuv ? 'M228 45L214 47L214 53L228 51Z' : 'M225 49L211 51L211 56L225 54Z'} fill="#1e293b" stroke={accentColor} strokeWidth="1.2" />
          {/* سقف و شیشه جلو */}
          <path
            d={
              isSuv
                ? 'M64 20C76 14 184 14 196 20L212 48H48L64 20Z'
                : 'M72 26C86 20 174 20 188 26L208 51H52L72 26Z'
            }
            fill="#0f172a"
            stroke="#475569"
            strokeWidth="1.8"
          />
          <path
            d={isSuv ? 'M68 23H192L204 45H56L68 23Z' : 'M76 28H184L200 48H60L76 28Z'}
            fill="#1e293b"
            fillOpacity="0.9"
          />
          {/* بدنه و کاپوت و سپر جلو */}
          <path
            d={
              isSuv
                ? 'M42 48C48 44 212 44 218 48L226 84C226 90 218 93 206 93H54C42 93 34 90 34 84L42 48Z'
                : 'M46 51C54 47 206 47 214 51L224 85C224 91 215 94 204 94H56C45 94 36 91 36 85L46 51Z'
            }
            fill="#1e293b"
            stroke={accentColor}
            strokeWidth="2"
          />
          {/* جلوپنجره مرکزی */}
          <path
            d={isSuv ? 'M94 60H166L160 80H100L94 60Z' : 'M96 63H164L158 79H102L96 63Z'}
            fill="#090d16"
            stroke="#64748b"
            strokeWidth="1.4"
          />
          {/* لوگوی برند در مرکز جلوپنجره */}
          <circle cx="130" cy={isSuv ? 70 : 71} r="6.5" fill="#0f172a" stroke={accentColor} strokeWidth="1.2" />
          {/* چراغ‌های LED جلو (نمای رخ) */}
          <path
            d={isSuv ? 'M46 57L78 60L74 68L44 65Z' : 'M48 60L80 63L76 70L46 67Z'}
            fill="#e0f2fe"
            style={{ filter: `drop-shadow(0 0 8px ${accentColor})` }}
          />
          <path
            d={isSuv ? 'M214 57L182 60L186 68L216 65Z' : 'M212 60L180 63L184 70L214 67Z'}
            fill="#e0f2fe"
            style={{ filter: `drop-shadow(0 0 8px ${accentColor})` }}
          />
          {/* مه شکن‌ها و ورودی هوای پایین */}
          <rect x="86" y="83" width="88" height="6" rx="3" fill="#020617" stroke="#334155" strokeWidth="1" />
        </svg>
      )}

      {/* برچسب نام برند و مدل روی نمای تمام‌رخ */}
      <div className="absolute top-2 right-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 border border-white/15 backdrop-blur-md">
        <VehicleBrandLogo name={name} brand={brand} className="w-3.5 h-3.5" color={accentColor} />
        <span className="text-[10px] font-bold text-white">{brand || name}</span>
      </div>
    </div>
  );
};

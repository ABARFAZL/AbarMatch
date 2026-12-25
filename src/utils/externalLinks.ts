import { AssetItem } from '../types';

export interface VehicleExternalLinks {
  divarUrl: string;
  officialNewPriceUrl: string;
  officialSiteLabel: string;
}

export function getVehicleExternalLinks(asset: Pick<AssetItem, 'name' | 'brand' | 'vehicleType'>): VehicleExternalLinks {
  const searchQuery = [asset.brand, asset.name]
    .filter(Boolean)
    .join(' ')
    .replace(/\(.*?\)/g, '')
    .trim();

  const isMotor = Boolean(asset.vehicleType?.startsWith('motor_'));
  const categorySlug = isMotor ? 'motorcycles' : 'auto';
  const divarUrl = `https://divar.ir/s/iran/${categorySlug}?q=${encodeURIComponent(searchQuery || (isMotor ? 'موتورسیکلت' : 'خودرو'))}`;

  const text = `${asset.brand || ''} ${asset.name}`.toLowerCase();

  if (
    text.includes('ایران خودرو') ||
    text.includes('ایران‌خودرو') ||
    text.includes('پژو') ||
    text.includes('دنا') ||
    text.includes('تارا') ||
    text.includes('سمند') ||
    text.includes('رانا') ||
    text.includes('هایما')
  ) {
    return {
      divarUrl,
      officialNewPriceUrl: 'https://esale.ikco.ir',
      officialSiteLabel: 'فروش رسمی ایران‌خودرو',
    };
  }

  if (
    text.includes('سایپا') ||
    text.includes('کوییک') ||
    text.includes('ساینا') ||
    text.includes('شاهین') ||
    text.includes('اطلس') ||
    text.includes('تیبا')
  ) {
    return {
      divarUrl,
      officialNewPriceUrl: 'https://saipa.iranecar.com',
      officialSiteLabel: 'فروش رسمی سایپا',
    };
  }

  if (
    text.includes('مدیران') ||
    text.includes('فونیکس') ||
    text.includes('تیگو') ||
    text.includes('ام‌وی‌ام') ||
    text.includes('x22') ||
    text.includes('x55') ||
    text.includes('آریزو')
  ) {
    return {
      divarUrl,
      officialNewPriceUrl: 'https://www.mvmchery.com',
      officialSiteLabel: 'سایت رسمی مدیران خودرو',
    };
  }

  if (
    text.includes('بهمن') ||
    text.includes('فیدلیتی') ||
    text.includes('دیگنیتی') ||
    text.includes('رسپکت') ||
    text.includes('مزدا')
  ) {
    return {
      divarUrl,
      officialNewPriceUrl: 'https://bahman.ir',
      officialSiteLabel: 'سایت رسمی گروه بهمن',
    };
  }

  if (text.includes('کرمان') || text.includes('کی‌ام‌سی') || text.includes('kmc') || text.includes('جک')) {
    return {
      divarUrl,
      officialNewPriceUrl: 'https://kermanmotor.com',
      officialSiteLabel: 'سایت رسمی کرمان موتور',
    };
  }

  if (text.includes('کویر') || text.includes('وسپا') || text.includes('کلیک') || text.includes('کراس')) {
    return {
      divarUrl,
      officialNewPriceUrl: 'https://kavirmotor.com',
      officialSiteLabel: 'سایت رسمی کویر موتور',
    };
  }

  return {
    divarUrl,
    officialNewPriceUrl: isMotor ? 'https://kavirmotor.com' : 'https://bama.ir/car',
    officialSiteLabel: isMotor ? 'مرجع قیمت نو موتور' : 'مرجع قیمت روز و کارخانه',
  };
}

export function getPropertyDivarUrl(city?: string, district?: string): string {
  const citySlug = city?.includes('تهران')
    ? 'tehran'
    : city?.includes('مشهد')
      ? 'mashhad'
      : city?.includes('اصفهان')
        ? 'isfahan'
        : city?.includes('شیراز')
          ? 'shiraz'
          : city?.includes('کرمان')
            ? 'kerman'
            : 'iran';
  const q = district ? `?q=${encodeURIComponent(district)}` : '';
  return `https://divar.ir/s/${citySlug}/buy-residential${q}`;
}

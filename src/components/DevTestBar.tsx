import React from 'react';
import { TestProfileId } from '../data/testProfiles';

interface DevTestBarProps {
  activeProfile: TestProfileId | null;
  onSelectProfile: (profileId: TestProfileId) => void;
}

// مطابق استاندارد ABARCORE: هیچ نوار تست توسعه‌دهنده‌ای روی نسخه‌های آنلاین/PWA نمایش داده نمی‌شود
export const DevTestBar: React.FC<DevTestBarProps> = () => null;

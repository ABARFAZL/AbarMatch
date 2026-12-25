import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './index.css';

// مدیریت سرویس‌ورکر: در حالت توسعه کش‌های قدیمی را پاک می‌کنیم و فقط در نسخه نهایی ثبت می‌کنیم
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const isProd = Boolean((import.meta as unknown as { env?: { PROD?: boolean } }).env?.PROD);
    if (isProd) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    } else {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.forEach((reg) => reg.unregister());
      }).catch(() => {});
      if ('caches' in window) {
        caches.keys().then((keys) => {
          keys.forEach((k) => caches.delete(k));
        }).catch(() => {});
      }
    }
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

/* =========================================================================
   ABARCORE UNIFIED STRICT PWA GATE (الگوی یکپارچه ABARJAA)
   - در تلگرام/اینستاگرام/پیام‌رسان‌ها و مرورگرهای غیرسافاری آیفون: صفحه فوق‌العاده خلوت با ۱ دکمه هدایت به مرورگر اصلی
   - در مرورگر اصلی (سافاری آیفون، کروم اندروید، سامسونگ، فایرفاکس، اج، دسکتاپ): اجبار نصب PWA روی صفحه اصلی بدون دکمه رد کردن
   - در حالت نصب‌شده (Standalone) یا localhost: ورود فوری بدون هیچ پرش صفحه‌ای
   ========================================================================= */
(function () {
  var scriptEl = document.currentScript;
  var APP_NAME = (scriptEl && scriptEl.getAttribute('data-app-name')) || document.title || 'ABAR';
  var APP_LOGO = (scriptEl && scriptEl.getAttribute('data-app-logo')) || '/icon-192.png';
  var APP_DOMAIN = (scriptEl && scriptEl.getAttribute('data-app-domain')) || location.host;
  var APP_ACCENT = (scriptEl && scriptEl.getAttribute('data-app-accent')) || '#f59e0b';

  var deferredInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredInstallPrompt = e;
    var btn = document.getElementById('abar-pwa-direct-btn');
    if (btn) btn.style.display = 'inline-flex';
  });

  window.addEventListener('appinstalled', function () {
    var hint = document.getElementById('abar-pwa-status-hint');
    if (hint) {
      hint.style.display = 'block';
      hint.style.color = '#34d399';
      hint.textContent = '✓ نصب کامل شد! اکنون ' + APP_NAME + ' را از روی صفحه اصلی باز کنید.';
    }
  });

  function isStandaloneOrLocal() {
    var params = new URLSearchParams(location.search);
    if (params.get('pwaGate') === '1') return false;
    if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') return true;
    var standaloneMedia = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
    var iosStandalone = window.navigator.standalone === true;
    var isAndroidWebView = /; wv\)/i.test(navigator.userAgent || '');
    return !!(standaloneMedia || iosStandalone || isAndroidWebView);
  }

  if (isStandaloneOrLocal()) return;

  function detectBrowser() {
    var ua = navigator.userAgent || '';
    var isIOS = /iphone|ipad|ipod/i.test(ua);
    var isAndroid = /android/i.test(ua);
    var isTelegramInApp = /telegram/i.test(ua) || typeof window.TelegramWebviewProxy !== 'undefined' || (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData);
    var isSocialInApp = /instagram|fbav|fban|whatsapp|line|snapchat/i.test(ua);
    var isSamsung = /samsungbrowser/i.test(ua);
    var isFirefox = /firefox|fxios/i.test(ua);
    var isEdge = /edg|edgios|edga/i.test(ua);
    var isOpera = /opr|opera/i.test(ua);
    var isChromeIOS = /crios/i.test(ua);
    var isChromeAndroid = isAndroid && /chrome/i.test(ua) && !isSamsung && !isEdge && !isOpera;
    var isSafariIOS = isIOS && /safari/i.test(ua) && !isChromeIOS && !isEdge && !isFirefox && !isSocialInApp && !isTelegramInApp;

    var ICO_SHARE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2" style="flex-shrink:0"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>';
    var ICO_ADD = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fde68a" stroke-width="2.2" style="flex-shrink:0"><rect x="3" y="3" width="18" height="18" rx="4"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>';
    var ICO_DOTS = '<svg width="18" height="18" viewBox="0 0 24 24" fill="#fde68a" style="flex-shrink:0"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
    var ICO_MENU = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fde68a" stroke-width="2.2" style="flex-shrink:0"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';

    if (isIOS && !isSafariIOS) {
      return { redirectOnly: true, openLabel: 'باز کردن در سافاری', isIOS: true };
    }
    if (isTelegramInApp || isSocialInApp) {
      return { redirectOnly: true, openLabel: 'باز کردن در مرورگر گوشی', isIOS: false };
    }
    if (isSafariIOS) {
      return {
        label: 'سافاری آیفون',
        canDirectInstall: false,
        steps: [
          { icon: ICO_SHARE, text: 'در پایین صفحه سافاری، دکمه <b>Share</b> (مربع با فلش بالا) را لمس کنید.' },
          { icon: ICO_ADD, text: 'گزینه <b>Add to Home Screen</b> (افزودن به صفحه اصلی) را بزنید.' },
          { icon: ICO_ADD, text: 'در بالا <b>Add</b> را بزنید و سپس <b>' + APP_NAME + '</b> را از روی صفحه اصلی گوشی باز کنید.' }
        ]
      };
    }
    if (isSamsung) {
      return {
        label: 'سامسونگ اینترنت',
        canDirectInstall: true,
        steps: [
          { icon: ICO_MENU, text: 'دکمه منو (سه‌خط) پایین سمت راست مرورگر را بزنید.' },
          { icon: ICO_ADD, text: 'گزینه <b>Add page to</b> و سپس <b>Home screen</b> را انتخاب کنید.' }
        ]
      };
    }
    if (isFirefox) {
      return {
        label: 'فایرفاکس',
        canDirectInstall: false,
        steps: [
          { icon: ICO_DOTS, text: 'دکمه سه‌نقطه مرورگر فایرفاکس را بزنید.' },
          { icon: ICO_ADD, text: 'گزینه <b>Install</b> یا <b>Add to Home screen</b> را انتخاب کنید.' }
        ]
      };
    }
    return {
      label: isEdge ? 'مرورگر اج' : (isOpera ? 'مرورگر اپرا' : (isChromeAndroid ? 'کروم اندروید' : 'مرورگر وب')),
      canDirectInstall: true,
      steps: [
        { icon: ICO_ADD, text: 'دکمه <b>«نصب مستقیم روی صفحه اصلی»</b> پایین را لمس کنید.' },
        { icon: ICO_DOTS, text: 'اگر پنجره نصب ظاهر نشد، سه‌نقطه بالا را بزنید و <b>Install app / Add to Home screen</b> را انتخاب کنید.' }
      ]
    };
  }

  function renderGate() {
    if (document.getElementById('abar-strict-pwa-gate')) return;
    var info = detectBrowser();
    var overlay = document.createElement('div');
    overlay.id = 'abar-strict-pwa-gate';
    overlay.setAttribute('dir', 'rtl');
    overlay.style.cssText = [
      'position:fixed', 'inset:0', 'z-index:2147483647',
      'background:radial-gradient(circle at 50% 18%, rgba(30,41,68,0.96) 0%, #060913 72%)',
      'display:flex', 'flex-direction:column', 'align-items:center', 'justify-content:center',
      'padding:max(env(safe-area-inset-top,16px),18px) 18px max(env(safe-area-inset-bottom,16px),18px)',
      'font-family:"Vazirmatn",-apple-system,BlinkMacSystemFont,Tahoma,sans-serif',
      'color:#f8fafc', 'text-align:center', 'overflow-y:auto',
      'user-select:none', '-webkit-user-select:none'
    ].join(';');

    var cardStyle = [
      'width:min(390px,100%)', 'border-radius:28px', 'padding:22px 18px',
      'background:rgba(16,22,38,0.78)', 'backdrop-filter:blur(32px) saturate(190%)',
      '-webkit-backdrop-filter:blur(32px) saturate(190%)',
      'border:1px solid rgba(255,255,255,0.16)',
      'box-shadow:inset 0 1px 1px rgba(255,255,255,0.24), 0 24px 60px rgba(0,0,0,0.65)'
    ].join(';');

    var innerHtml = '<div style="display:flex;flex-direction:column;align-items:center;gap:10px;margin-bottom:16px">' +
      '<img src="' + APP_LOGO + '" alt="' + APP_NAME + '" style="width:74px;height:74px;border-radius:22px;object-fit:cover;border:1px solid rgba(255,255,255,0.24);box-shadow:0 14px 32px rgba(0,0,0,0.55)" />' +
      '<strong style="font-size:21px;font-weight:900;letter-spacing:0">' + APP_NAME + '</strong>' +
    '</div>';

    if (info.redirectOnly) {
      innerHtml += '<div style="' + cardStyle + '">' +
        '<button id="abar-pwa-ext-btn" type="button" style="width:100%;padding:14px 16px;border-radius:999px;border:1px solid rgba(255,255,255,0.3);background:linear-gradient(135deg,#f59e0b,#eab308);color:#090d16;font-weight:900;font-size:14.5px;display:inline-flex;align-items:center;justify-content:center;gap:9px;cursor:pointer;box-shadow:0 10px 26px rgba(245,158,11,0.35)">' +
          '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>' +
          '<span>' + info.openLabel + '</span>' +
        '</button>' +
        '<div id="abar-pwa-ext-hint" style="display:none;font-size:12px;color:#cbd5e1;margin-top:12px;line-height:1.7"></div>' +
      '</div>';
    } else {
      var stepsHtml = info.steps.map(function (st, idx) {
        return '<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.10);text-align:right;font-size:12.5px;line-height:1.7">' +
          '<span style="width:24px;height:24px;border-radius:50%;background:rgba(245,158,11,0.2);border:1px solid rgba(245,158,11,0.45);color:#fde68a;font-weight:900;font-size:12px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">' + (idx + 1).toLocaleString('fa-IR') + '</span>' +
          '<div style="display:flex;align-items:center;gap:8px;flex:1">' + st.icon + '<span>' + st.text + '</span></div>' +
        '</div>';
      }).join('');

      innerHtml += '<div style="' + cardStyle + '">' +
        '<div style="font-size:15px;font-weight:900;margin-bottom:8px">نصب ' + APP_NAME + ' روی صفحه اصلی</div>' +
        '<div style="display:inline-flex;padding:4px 12px;border-radius:999px;font-size:11.5px;font-weight:800;background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.35);color:#7dd3fc;margin-bottom:14px">' + info.label + '</div>' +
        '<div style="display:flex;flex-direction:column;gap:9px;margin-bottom:14px">' + stepsHtml + '</div>' +
        '<button id="abar-pwa-direct-btn" type="button" style="display:' + (deferredInstallPrompt ? 'inline-flex' : 'none') + ';width:100%;padding:13px 16px;border-radius:999px;border:1px solid rgba(255,255,255,0.3);background:linear-gradient(135deg,#f59e0b,#eab308);color:#090d16;font-weight:900;font-size:14px;align-items:center;justify-content:center;gap:8px;cursor:pointer;box-shadow:0 10px 26px rgba(245,158,11,0.35)">نصب مستقیم روی صفحه اصلی</button>' +
        '<div id="abar-pwa-status-hint" style="display:none;font-size:12px;margin-top:10px;line-height:1.7;font-weight:700"></div>' +
      '</div>';
    }

    overlay.innerHTML = innerHtml;
    document.body.appendChild(overlay);
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    var extBtn = document.getElementById('abar-pwa-ext-btn');
    if (extBtn) {
      extBtn.addEventListener('click', function () {
        var targetUrl = 'https://' + APP_DOMAIN;
        var hint = document.getElementById('abar-pwa-ext-hint');
        if (info.isIOS) {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(targetUrl).catch(function () {});
          window.location.href = 'x-safari-https://' + APP_DOMAIN;
          setTimeout(function () {
            if (hint) { hint.style.display = 'block'; hint.textContent = 'لینک کپی شد — در مرورگر سافاری باز کنید.'; }
          }, 700);
        } else {
          window.location.href = 'intent://' + APP_DOMAIN + '#Intent;scheme=https;package=com.android.chrome;end';
          setTimeout(function () {
            if (hint) { hint.style.display = 'block'; hint.textContent = 'اگر مرورگر باز نشد، از منوی بالا «باز کردن در مرورگر» را بزنید.'; }
          }, 800);
        }
      });
    }

    var directBtn = document.getElementById('abar-pwa-direct-btn');
    if (directBtn) {
      directBtn.addEventListener('click', function () {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        deferredInstallPrompt.userChoice.then(function () { deferredInstallPrompt = null; });
      });
    }
  }

  if (document.body) renderGate();
  else document.addEventListener('DOMContentLoaded', renderGate);
})();

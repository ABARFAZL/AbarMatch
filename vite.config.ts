import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

function mobileConfigPlugin(): Plugin {
  return {
    name: 'vite-plugin-mobileconfig',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url ? req.url.split('?')[0] : '';
        
        // ۱. اندپوینت داینامیک پروفایل نصب آیفون /api/mobileconfig
        if (url === '/api/mobileconfig') {
          const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
          const proto = req.headers['x-forwarded-proto'] || (req.socket && (req.socket as any).encrypted ? 'https' : 'http');
          const targetUrl = `${proto}://${host}/?source=ios_profile`;

          let iconBase64 = '';
          try {
            const iconPath = path.resolve('public/apple-touch-icon.png');
            if (fs.existsSync(iconPath)) {
              iconBase64 = fs.readFileSync(iconPath).toString('base64');
            }
          } catch {
            iconBase64 = '';
          }

          const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>ConsentText</key>
    <dict>
        <key>default</key>
        <string>این پروفایل میانبر اپلیکیشن مدیریت ثروت ابرپول (AbarPool) را به صورت تمام‌صفحه به صفحه اصلی آیفون شما اضافه می‌کند.</string>
    </dict>
    <key>PayloadContent</key>
    <array>
        <dict>
            <key>FullScreen</key>
            <true/>
            <key>Icon</key>
            <data>
${iconBase64}
            </data>
            <key>IsRemovable</key>
            <true/>
            <key>Label</key>
            <string>ابرپول</string>
            <key>PayloadDescription</key>
            <string>میانبر اپلیکیشن ابرپول (AbarPool)</string>
            <key>PayloadDisplayName</key>
            <string>AbarPool Web Clip</string>
            <key>PayloadIdentifier</key>
            <string>com.abarpool.app.webclip</string>
            <key>PayloadType</key>
            <string>com.apple.webClip.managed</string>
            <key>PayloadUUID</key>
            <string>A82C7E14-4148-4394-9D22-C83C9072F41B</string>
            <key>PayloadVersion</key>
            <integer>1</integer>
            <key>Precomposed</key>
            <true/>
            <key>URL</key>
            <string>${targetUrl}</string>
        </dict>
    </array>
    <key>PayloadDescription</key>
    <string>پروفایل نصب سریع اپلیکیشن ابرپول روی آیفون</string>
    <key>PayloadDisplayName</key>
    <string>نصب مستقیم اپلیکیشن ابرپول (AbarPool)</string>
    <key>PayloadIdentifier</key>
    <string>com.abarpool.app.profile</string>
    <key>PayloadOrganization</key>
    <string>AbarPool</string>
    <key>PayloadRemovalDisallowed</key>
    <false/>
    <key>PayloadType</key>
    <string>Configuration</string>
    <key>PayloadUUID</key>
    <string>5D089851-A3C9-4B52-9457-3B2807C2F009</string>
    <key>PayloadVersion</key>
    <integer>1</integer>
</dict>
</plist>`;

          res.setHeader('Content-Type', 'application/x-apple-aspen-config; charset=utf-8');
          res.setHeader('Content-Disposition', 'attachment; filename="AbarPool.mobileconfig"');
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          res.statusCode = 200;
          res.end(xml);
          return;
        }

        // ۲. تنظیم خودکار MIME-Type فایل‌های دانلود
        if (url.startsWith('/downloads/')) {
          const filePath = path.resolve(path.join('public', url));
          if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            if (url.endsWith('.mobileconfig')) {
              res.setHeader('Content-Type', 'application/x-apple-aspen-config; charset=utf-8');
              res.setHeader('Content-Disposition', 'attachment; filename="AbarPool.mobileconfig"');
            } else if (url.endsWith('.apk')) {
              res.setHeader('Content-Type', 'application/vnd.android.package-archive');
              res.setHeader('Content-Disposition', 'attachment; filename="AbarPool.apk"');
            } else if (url.endsWith('.exe')) {
              res.setHeader('Content-Type', 'application/octet-stream');
              res.setHeader('Content-Disposition', 'attachment; filename="AbarPool-Setup.exe"');
            } else if (url.endsWith('.dmg')) {
              res.setHeader('Content-Type', 'application/x-apple-diskimage');
              res.setHeader('Content-Disposition', 'attachment; filename="AbarPool-Mac.dmg"');
            } else if (url.endsWith('.AppImage')) {
              res.setHeader('Content-Type', 'application/x-executable');
              res.setHeader('Content-Disposition', 'attachment; filename="AbarPool-Linux.AppImage"');
            }
          }
        }

        next();
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    mobileConfigPlugin(),
  ],
  server: {
    port: 3000,
    host: true,
  },
});

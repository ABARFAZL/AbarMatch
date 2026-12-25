import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3000;
const DIST_DIR = path.join(__dirname, 'dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.mobileconfig': 'application/x-apple-aspen-config; charset=utf-8',
  '.apk': 'application/vnd.android.package-archive',
  '.exe': 'application/octet-stream',
  '.dmg': 'application/x-apple-diskimage',
  '.AppImage': 'application/x-executable',
};

function getIconBase64() {
  try {
    const iconPath = path.join(DIST_DIR, 'apple-touch-icon.png');
    if (fs.existsSync(iconPath)) {
      return fs.readFileSync(iconPath).toString('base64');
    }
  } catch {
    // نادیده گرفتن
  }
  return '';
}

const server = http.createServer((req, res) => {
  const url = req.url ? req.url.split('?')[0] : '/';

  // ۱. روت اختصاصی داینامیک پروفایل آیفون
  if (url === '/api/mobileconfig') {
    const host = req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`;
    const proto = req.headers['x-forwarded-proto'] || (req.socket.encrypted ? 'https' : 'http');
    const targetUrl = `${proto}://${host}/?source=ios_profile`;
    const iconBase64 = getIconBase64();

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

    res.writeHead(200, {
      'Content-Type': 'application/x-apple-aspen-config; charset=utf-8',
      'Content-Disposition': 'attachment; filename="AbarPool.mobileconfig"',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(xml);
    return;
  }

  // ۲. هندل کردن فایل‌های استاتیک و دانلودها
  let safePath = path.normalize(url).replace(/^(\.\.[\/\\])+/, '');
  if (safePath === '/' || safePath === '\\') safePath = '/index.html';

  let filePath = path.join(DIST_DIR, safePath);

  // اگر فایل وجود نداشت، به index.html بازگردان (SPA Fallback)
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const headers = {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*',
    };

    if (ext === '.mobileconfig') {
      headers['Content-Disposition'] = 'attachment; filename="AbarPool.mobileconfig"';
    } else if (ext === '.apk') {
      headers['Content-Disposition'] = 'attachment; filename="AbarPool.apk"';
    } else if (ext === '.exe') {
      headers['Content-Disposition'] = 'attachment; filename="AbarPool-Setup.exe"';
    }

    res.writeHead(200, headers);
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`سرور ابرپول با موفقیت روی آدرس http://localhost:${PORT} فعال شد.`);
});

@echo off
chcp 65001 > nul
echo در حال اجرای سرور مدیر مالی ابارول...
npm run dev -- --host 0.0.0.0 --port 3000
pause

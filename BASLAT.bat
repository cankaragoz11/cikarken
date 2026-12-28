@echo off
rem Uygulamayi bu bilgisayarda acar. Kapatmak icin bu pencereyi kapat.
cd /d "%~dp0"
start "" http://localhost:4173/
node tools\serve.mjs 4173
pause

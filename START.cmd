@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 24: https://nodejs.org/en/download
  pause
  exit /b 1
)
if not exist node_modules call npm.cmd ci
if errorlevel 1 goto fail
call npm.cmd run setup
if errorlevel 1 goto fail
call npm.cmd run db:local
if errorlevel 1 goto fail
call npm.cmd run db:init
if errorlevel 1 goto fail
call npm.cmd run db:generate
if errorlevel 1 goto fail
call npm.cmd run db:migrate
if errorlevel 1 goto fail
call npm.cmd run db:seed
if errorlevel 1 goto fail
call npm.cmd run build
if errorlevel 1 goto fail
echo Store: http://localhost:4000
echo Admin credentials: SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env
call npm.cmd start
exit /b %errorlevel%
:fail
echo Startup failed. Check errors above and README.md
pause
exit /b 1

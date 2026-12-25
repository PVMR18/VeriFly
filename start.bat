@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Get the LTS version from https://nodejs.org & pause & exit /b 1)
if not exist backend\package.json (echo Put start.bat in the folder that contains "backend" and "frontend". & pause & exit /b 1)

if not exist backend\.env copy backend\.env.example backend\.env >nul

if not exist backend\node_modules\.ready (
  echo Installing the backend, first time only...
  pushd backend
  call npm install || (echo Install failed. & pause & exit /b 1)
  type nul > node_modules\.ready
  popd
)
if not exist frontend\node_modules\.ready (
  echo Installing the frontend, first time only...
  pushd frontend
  call npm install || (echo Install failed. & pause & exit /b 1)
  type nul > node_modules\.ready
  popd
)
if not exist backend\.seeded (
  echo Loading the sample records, first time only...
  pushd backend
  call npm run seed || (echo Could not load records. Check that MongoDB is running. & pause & exit /b 1)
  type nul > .seeded
  popd
)

start "Backend - keep open" /d "%~dp0backend" cmd /k npm start
start "Frontend - keep open" /d "%~dp0frontend" cmd /k npm run dev
timeout /t 8 >nul
start "" http://localhost:5173

@echo off
title Backend Server - Port 5000
echo ========================================
echo   Mr. Baker POS - Backend Server
echo ========================================
echo.
cd /d "%~dp0"

echo Checking dependencies...
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    echo.
)

echo Checking MongoDB connection...
node test-connection.js
if errorlevel 1 (
    echo.
    echo ERROR: Cannot connect to MongoDB!
    echo Please make sure MongoDB is running.
    pause
    exit /b 1
)
echo.

echo ========================================
echo Starting server on http://localhost:5000
echo ========================================
echo Press Ctrl+C to stop the server
echo.

node server.js
pause


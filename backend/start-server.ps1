# Start Backend Server Script
Write-Host "Starting Backend Server..." -ForegroundColor Green

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
}

# Start the server
Write-Host "Starting server on port 5000..." -ForegroundColor Cyan
node server.js


# PowerShell script to start both frontend and backend servers
# Run this script to ensure both servers are running

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Starting EDM Application Servers" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check if MongoDB is needed
Write-Host "Checking prerequisites..." -ForegroundColor Yellow

# Check if MongoDB is running (port 27017)
$mongoCheck = netstat -ano | findstr ":27017" | findstr "LISTENING"
if (-not $mongoCheck) {
    Write-Host "⚠ MongoDB might not be running (port 27017 not found)" -ForegroundColor Yellow
    Write-Host "  The backend requires MongoDB. Starting it anyway..." -ForegroundColor Gray
} else {
    Write-Host "✓ MongoDB appears to be running" -ForegroundColor Green
}
Write-Host ""

# Check if frontend is already running
Write-Host "Checking Frontend (Port 3000)..." -ForegroundColor Yellow
$frontendRunning = netstat -ano | findstr ":3000" | findstr "LISTENING"
if ($frontendRunning) {
    Write-Host "✓ Frontend is already running on port 3000" -ForegroundColor Green
} else {
    Write-Host "Starting Frontend server..." -ForegroundColor Yellow
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\frontend'; npm run dev"
    Write-Host "✓ Frontend server starting in new window..." -ForegroundColor Green
    Start-Sleep -Seconds 2
}
Write-Host ""

# Check if backend is already running
Write-Host "Checking Backend (Port 3001)..." -ForegroundColor Yellow
$backendRunning = netstat -ano | findstr ":3001" | findstr "LISTENING"
if ($backendRunning) {
    Write-Host "✓ Backend is already running on port 3001" -ForegroundColor Green
} else {
    Write-Host "Starting Backend server..." -ForegroundColor Yellow
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\backend'; npm start"
    Write-Host "✓ Backend server starting in new window..." -ForegroundColor Green
    Start-Sleep -Seconds 3
}
Write-Host ""

# Wait a moment for servers to start
Write-Host "Waiting for servers to initialize..." -ForegroundColor Gray
Start-Sleep -Seconds 5

# Verify servers are running
Write-Host ""
Write-Host "Verifying servers..." -ForegroundColor Yellow
$frontendCheck = netstat -ano | findstr ":3000" | findstr "LISTENING"
$backendCheck = netstat -ano | findstr ":3001" | findstr "LISTENING"

if ($frontendCheck -and $backendCheck) {
    Write-Host ""
    Write-Host "================================================" -ForegroundColor Green
    Write-Host "  ✓ Both servers are running!" -ForegroundColor Green
    Write-Host "================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Frontend: http://192.168.0.107:3000" -ForegroundColor Cyan
    Write-Host "Backend:  http://192.168.0.107:3001/api" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Generated links should now work!" -ForegroundColor Green
    Write-Host "Example: http://192.168.0.107:3000/download/{fileId}" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "================================================" -ForegroundColor Red
    Write-Host "  ⚠ Some servers may not have started" -ForegroundColor Yellow
    Write-Host "================================================" -ForegroundColor Red
    Write-Host ""
    if (-not $frontendCheck) {
        Write-Host "✗ Frontend is not running" -ForegroundColor Red
        Write-Host "  Manually start with: cd frontend; npm run dev" -ForegroundColor Yellow
    }
    if (-not $backendCheck) {
        Write-Host "✗ Backend is not running" -ForegroundColor Red
        Write-Host "  Manually start with: cd backend; npm start" -ForegroundColor Yellow
        Write-Host "  Make sure MongoDB is running first!" -ForegroundColor Yellow
    }
    Write-Host ""
}

Write-Host "Run '.\diagnose-connection.ps1' to check connectivity" -ForegroundColor Gray
Write-Host ""


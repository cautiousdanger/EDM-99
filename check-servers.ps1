# PowerShell script to check if servers are running and accessible

Write-Host "Checking EDM Application Servers..." -ForegroundColor Green
Write-Host ""

# Check if port 3000 is listening
Write-Host "Checking Frontend (Port 3000)..." -ForegroundColor Yellow
$frontend = netstat -ano | findstr ":3000" | findstr "LISTENING"
if ($frontend) {
    Write-Host "  ✓ Frontend server is running on port 3000" -ForegroundColor Green
    $frontendListening = netstat -ano | findstr ":3000" | findstr "0.0.0.0:3000"
    if ($frontendListening) {
        Write-Host "  ✓ Frontend is listening on all interfaces (0.0.0.0)" -ForegroundColor Green
    } else {
        Write-Host "  ⚠ Frontend might not be accessible from network" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ✗ Frontend server is NOT running" -ForegroundColor Red
    Write-Host "    Start it with: cd frontend; npm run dev" -ForegroundColor Yellow
}

Write-Host ""

# Check if port 3001 is listening
Write-Host "Checking Backend (Port 3001)..." -ForegroundColor Yellow
$backend = netstat -ano | findstr ":3001" | findstr "LISTENING"
if ($backend) {
    Write-Host "  ✓ Backend server is running on port 3001" -ForegroundColor Green
    $backendListening = netstat -ano | findstr ":3001" | findstr "0.0.0.0:3001"
    if ($backendListening) {
        Write-Host "  ✓ Backend is listening on all interfaces (0.0.0.0)" -ForegroundColor Green
    } else {
        Write-Host "  ⚠ Backend might not be accessible from network" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ✗ Backend server is NOT running" -ForegroundColor Red
    Write-Host "    Start it with: cd backend; npm start" -ForegroundColor Yellow
}

Write-Host ""

# Check firewall rules
Write-Host "Checking Firewall Rules..." -ForegroundColor Yellow
$firewall3000 = netsh advfirewall firewall show rule name="EDM Frontend Port 3000" 2>$null
$firewall3001 = netsh advfirewall firewall show rule name="EDM Backend Port 3001" 2>$null

if ($firewall3000) {
    Write-Host "  ✓ Firewall rule for port 3000 exists" -ForegroundColor Green
} else {
    Write-Host "  ⚠ Firewall rule for port 3000 NOT found" -ForegroundColor Yellow
    Write-Host "    Run setup-firewall.ps1 as Administrator to add it" -ForegroundColor Yellow
}

if ($firewall3001) {
    Write-Host "  ✓ Firewall rule for port 3001 exists" -ForegroundColor Green
} else {
    Write-Host "  ⚠ Firewall rule for port 3001 NOT found" -ForegroundColor Yellow
    Write-Host "    Run setup-firewall.ps1 as Administrator to add it" -ForegroundColor Yellow
}

Write-Host ""

# Test connectivity
Write-Host "Testing Connectivity..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://192.168.0.107:3000" -TimeoutSec 2 -UseBasicParsing -ErrorAction Stop
    Write-Host "  ✓ Frontend is accessible at http://192.168.0.107:3000" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Frontend is NOT accessible at http://192.168.0.107:3000" -ForegroundColor Red
    Write-Host "    Error: $($_.Exception.Message)" -ForegroundColor Red
}

try {
    $response = Invoke-WebRequest -Uri "http://192.168.0.107:3001/api/health" -TimeoutSec 2 -UseBasicParsing -ErrorAction Stop
    Write-Host "  ✓ Backend API is accessible at http://192.168.0.107:3001/api" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Backend API is NOT accessible at http://192.168.0.107:3001/api" -ForegroundColor Red
    Write-Host "    Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "Network Access URLs:" -ForegroundColor Cyan
Write-Host "  Frontend: http://192.168.0.107:3000" -ForegroundColor White
Write-Host "  Backend:  http://192.168.0.107:3001/api" -ForegroundColor White




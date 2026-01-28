# PowerShell script to diagnose connection issues with generated links

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  EDM Application Connection Diagnostics" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check Frontend Server (Port 3000)
Write-Host "1. Checking Frontend Server (Port 3000)..." -ForegroundColor Yellow
$frontend = netstat -ano | findstr ":3000" | findstr "LISTENING"
if ($frontend) {
    Write-Host "   ✓ Frontend server is RUNNING" -ForegroundColor Green
    $frontendAllInterfaces = netstat -ano | findstr ":3000" | findstr "0.0.0.0:3000"
    if ($frontendAllInterfaces) {
        Write-Host "   ✓ Frontend is accessible from network (0.0.0.0)" -ForegroundColor Green
    } else {
        Write-Host "   ⚠ Frontend might not be accessible from network" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ✗ Frontend server is NOT RUNNING" -ForegroundColor Red
    Write-Host "   → Start it with: cd frontend; npm run dev" -ForegroundColor Yellow
}
Write-Host ""

# Check Backend Server (Port 3001)
Write-Host "2. Checking Backend Server (Port 3001)..." -ForegroundColor Yellow
$backend = netstat -ano | findstr ":3001" | findstr "LISTENING"
if ($backend) {
    Write-Host "   ✓ Backend server is RUNNING" -ForegroundColor Green
    $backendAllInterfaces = netstat -ano | findstr ":3001" | findstr "0.0.0.0:3001"
    if ($backendAllInterfaces) {
        Write-Host "   ✓ Backend is accessible from network (0.0.0.0)" -ForegroundColor Green
    } else {
        Write-Host "   ⚠ Backend might not be accessible from network" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ✗ Backend server is NOT RUNNING" -ForegroundColor Red
    Write-Host "   → Start it with: cd backend; npm start" -ForegroundColor Yellow
}
Write-Host ""

# Test Network Connectivity
Write-Host "3. Testing Network Connectivity..." -ForegroundColor Yellow
$networkIP = "192.168.0.107"

# Test Frontend
Write-Host "   Testing Frontend at http://$networkIP:3000..." -ForegroundColor Gray
try {
    $response = Invoke-WebRequest -Uri "http://$networkIP:3000" -TimeoutSec 3 -UseBasicParsing -ErrorAction Stop
    Write-Host "   ✓ Frontend is accessible at http://$networkIP:3000" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Frontend is NOT accessible: $($_.Exception.Message)" -ForegroundColor Red
}

# Test Backend
Write-Host "   Testing Backend at http://$networkIP:3001/api/health..." -ForegroundColor Gray
try {
    $response = Invoke-WebRequest -Uri "http://$networkIP:3001/api/health" -TimeoutSec 3 -UseBasicParsing -ErrorAction Stop
    Write-Host "   ✓ Backend API is accessible at http://$networkIP:3001/api" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Backend API is NOT accessible: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Check Firewall Rules
Write-Host "4. Checking Firewall Rules..." -ForegroundColor Yellow
$firewall3000 = netsh advfirewall firewall show rule name="EDM Frontend Port 3000" 2>$null | Out-String
$firewall3001 = netsh advfirewall firewall show rule name="EDM Backend Port 3001" 2>$null | Out-String

if ($firewall3000 -match "Enabled.*Yes") {
    Write-Host "   ✓ Firewall rule for port 3000 is enabled" -ForegroundColor Green
} else {
    Write-Host "   ⚠ Firewall rule for port 3000 NOT found or disabled" -ForegroundColor Yellow
    Write-Host "   → Run setup-firewall.ps1 as Administrator" -ForegroundColor Yellow
}

if ($firewall3001 -match "Enabled.*Yes") {
    Write-Host "   ✓ Firewall rule for port 3001 is enabled" -ForegroundColor Green
} else {
    Write-Host "   ⚠ Firewall rule for port 3001 NOT found or disabled" -ForegroundColor Yellow
    Write-Host "   → Run setup-firewall.ps1 as Administrator" -ForegroundColor Yellow
}
Write-Host ""

# Summary and Recommendations
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Summary and Recommendations" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

if ($frontend -and $backend) {
    Write-Host "✓ Both servers are running!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Your generated links should work at:" -ForegroundColor White
    Write-Host "  http://$networkIP:3000/download/{fileId}" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "If links still don't work:" -ForegroundColor Yellow
    Write-Host "  1. Check firewall rules (run setup-firewall.ps1 as Admin)" -ForegroundColor White
    Write-Host "  2. Try accessing the frontend from another device on the same network" -ForegroundColor White
    Write-Host "  3. Verify MongoDB is running (required for backend)" -ForegroundColor White
} else {
    Write-Host "✗ Issues detected! Please fix the following:" -ForegroundColor Red
    Write-Host ""
    if (-not $frontend) {
        Write-Host "  → Start Frontend: cd frontend; npm run dev" -ForegroundColor Yellow
    }
    if (-not $backend) {
        Write-Host "  → Start Backend: cd backend; npm start" -ForegroundColor Yellow
        Write-Host "    (Make sure MongoDB is running first!)" -ForegroundColor Gray
    }
}
Write-Host ""


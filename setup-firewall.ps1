# PowerShell script to add Windows Firewall rules for EDM application
# Run this script as Administrator

Write-Host "Setting up Windows Firewall rules for EDM application..." -ForegroundColor Green

# Add rule for Frontend (Port 3000)
Write-Host "Adding rule for Frontend (Port 3000)..." -ForegroundColor Yellow
netsh advfirewall firewall add rule name="EDM Frontend Port 3000" dir=in action=allow protocol=TCP localport=3000

# Add rule for Backend (Port 3001)
Write-Host "Adding rule for Backend (Port 3001)..." -ForegroundColor Yellow
netsh advfirewall firewall add rule name="EDM Backend Port 3001" dir=in action=allow protocol=TCP localport=3001

Write-Host "`nFirewall rules added successfully!" -ForegroundColor Green
Write-Host "You can now access the application from other devices on your network." -ForegroundColor Green
Write-Host "`nFrontend: http://192.168.0.107:3000" -ForegroundColor Cyan
Write-Host "Backend API: http://192.168.0.107:3001/api" -ForegroundColor Cyan




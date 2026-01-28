# Fix: ERR_CONNECTION_REFUSED for Generated Links

## Problem
When you copy a generated link and try to access it, you get:
```
ERR_CONNECTION_REFUSED
192.168.0.107 refused to connect
```

## Root Cause
**The backend server is not running!**

Generated links point to: `http://192.168.0.107:3000/download/{fileId}`
- ✅ Frontend server (port 3000) is running
- ❌ Backend server (port 3001) is NOT running
- When someone clicks the link, the frontend loads but can't connect to the backend API

## Solution

### Step 1: Start the Backend Server

Open a **new terminal window** and run:

```powershell
cd backend
npm start
```

**Important:** Keep this terminal window open! The backend must keep running.

### Step 2: Verify Both Servers Are Running

Check if both servers are running:

```powershell
# Check Frontend (should show port 3000)
netstat -ano | findstr ":3000"

# Check Backend (should show port 3001)
netstat -ano | findstr ":3001"
```

### Step 3: Test the Connection

1. Open a browser on the same computer and go to:
   - Frontend: `http://192.168.0.107:3000`
   - Backend: `http://192.168.0.107:3001/api/health`

2. If both work, try your generated link again.

### Step 4: Quick Start Script (Optional)

To start both servers easily, run:

```powershell
.\start-all-servers.ps1
```

This will start both frontend and backend in separate windows.

## Troubleshooting

### Backend won't start

**MongoDB not running:**
```
Error: MongoDB connection error
```

**Fix:** Start MongoDB first:
- Windows: Usually runs as a service (check Task Manager)
- Or install and start MongoDB manually

**Port already in use:**
```
Error: Port 3001 already in use
```

**Fix:** 
1. Find what's using port 3001: `netstat -ano | findstr ":3001"`
2. Kill that process or change the port in `backend/.env`:
   ```
   PORT=3002
   ```

### Firewall Issues

If servers are running but still can't connect from other devices:

1. Run firewall setup script (as Administrator):
   ```powershell
   .\setup-firewall.ps1
   ```

2. Or manually allow ports 3000 and 3001 in Windows Firewall

### Still Not Working?

1. **Check both servers are running:**
   ```powershell
   netstat -ano | findstr ":3000"
   netstat -ano | findstr ":3001"
   ```

2. **Verify frontend can access backend:**
   - Open browser console (F12) on the download page
   - Check for CORS or network errors

3. **Test from another device:**
   - Make sure both devices are on the same network
   - Try accessing `http://192.168.0.107:3000` from the other device

## Expected Behavior

Once both servers are running:

1. **Generated link format:** `http://192.168.0.107:3000/download/{fileId}`
2. **When clicked:**
   - Frontend loads the download form ✅
   - User fills out the form ✅
   - Form submits to backend API ✅
   - File downloads ✅

## Quick Reference

**Start Frontend:**
```powershell
cd frontend
npm run dev
```

**Start Backend:**
```powershell
cd backend
npm start
```

**Start Both (Windows):**
```powershell
.\start-all-servers.ps1
```

**Check Status:**
```powershell
.\diagnose-connection.ps1
```

---

**Remember:** Both servers must be running for generated links to work!


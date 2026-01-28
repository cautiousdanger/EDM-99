# 🌐 Network Setup - Access from Any Device

## 🎯 Your IP Configuration

**Your Network IP:** `192.168.0.107`

This allows anyone on your network to access the system!

## 📋 Step-by-Step Setup

### Step 1: Update Environment Variables

#### Backend `.env` file:

Create or update `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/file
NODE_ENV=development
FRONTEND_URL=http://192.168.0.107:5173
HOST=0.0.0.0
```

#### Frontend `.env` file:

Create or update `frontend/.env`:
```env
VITE_API_URL=http://192.168.0.107:5000/api
```

### Step 2: Start Backend

```bash
cd backend
npm run dev
```

You should see:
```
✅ Backend server running on http://localhost:5000
✅ Network access: http://192.168.0.107:5000
```

### Step 3: Start Frontend

```bash
cd frontend
npm run dev
```

You should see:
```
VITE v7.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: http://192.168.0.107:5173/
```

### Step 4: Access from Any Device

**On your computer:**
- `http://localhost:5173` or `http://192.168.0.107:5173`

**On other devices (phone, tablet, other computers):**
- `http://192.168.0.107:5173`

## 🔗 Your Links Will Be

When you generate a link, it will be:
```
http://192.168.0.107:5173/download/{fileId}
```

**Example:**
```
http://192.168.0.107:5173/download/abc123xyz
```

## ✅ How to Use

1. **Generate link:** `http://192.168.0.107:5173/generate-link`
2. **Get link:** `http://192.168.0.107:5173/download/abc123`
3. **Put link anywhere** (PDF/Word/PPT/Email)
4. **Anyone can click** (from any device on network)
5. **Form opens** → User fills details → File downloads → MongoDB → Excel

## 🔧 Firewall Settings

### Windows Firewall:

1. Open **Windows Defender Firewall**
2. Click **"Allow an app through firewall"**
3. Allow **Node.js** for both Private and Public networks
4. Or allow ports **5000** and **5173**

### Quick Command (Run as Administrator):

```powershell
netsh advfirewall firewall add rule name="Node.js Backend" dir=in action=allow protocol=TCP localport=5000
netsh advfirewall firewall add rule name="Node.js Frontend" dir=in action=allow protocol=TCP localport=5173
```

## 📱 Testing from Other Devices

### On Your Phone/Tablet:

1. Make sure phone is on **same WiFi network**
2. Open browser
3. Go to: `http://192.168.0.107:5173`
4. Should see the EDM Download System page!

### On Another Computer:

1. Make sure on **same network**
2. Open browser
3. Go to: `http://192.168.0.107:5173`
4. Should work!

## 🎯 Complete URLs

**Frontend:**
- Local: `http://localhost:5173`
- Network: `http://192.168.0.107:5173`

**Backend API:**
- Local: `http://localhost:5000/api`
- Network: `http://192.168.0.107:5000/api`

**Download Links:**
- Format: `http://192.168.0.107:5173/download/{fileId}`
- Example: `http://192.168.0.107:5173/download/abc123xyz`

## 🔍 Troubleshooting

### Can't Access from Other Devices

**Problem:** Other devices can't connect

**Solutions:**
1. Check firewall settings (allow ports 5000 and 5173)
2. Make sure devices are on same WiFi network
3. Check backend is running: `http://192.168.0.107:5000/api/health`
4. Check frontend is running: `http://192.168.0.107:5173`
5. Try disabling firewall temporarily to test

### CORS Errors

**Problem:** Browser shows CORS errors

**Solutions:**
1. Check `.env` files have correct IP addresses
2. Restart both backend and frontend
3. Clear browser cache
4. Check backend console for CORS errors

### Connection Refused

**Problem:** Can't connect to backend

**Solutions:**
1. Make sure backend is running
2. Check backend is listening on `0.0.0.0` (all interfaces)
3. Verify IP address is correct: `192.168.0.107`
4. Check firewall isn't blocking

## ✅ Verification Checklist

- [ ] Backend `.env` has `FRONTEND_URL=http://192.168.0.107:5173`
- [ ] Frontend `.env` has `VITE_API_URL=http://192.168.0.107:5000/api`
- [ ] Backend is running and accessible
- [ ] Frontend is running and accessible
- [ ] Firewall allows ports 5000 and 5173
- [ ] Can access from `http://192.168.0.107:5173` on your computer
- [ ] Can access from other devices on network

## 🎉 That's It!

Now your system is accessible on your network:
- ✅ Anyone on your network can access it
- ✅ Links work from any device
- ✅ Form opens → Submit → Download → MongoDB → Excel
- ✅ Everything works on `192.168.0.107`!

**Your universal links will be:**
```
http://192.168.0.107:5173/download/{fileId}
```

Put these links anywhere, and anyone on your network can use them! 🚀









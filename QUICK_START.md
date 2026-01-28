# ⚡ Quick Start Guide

Get your EDM download system running in 3 steps!

## Step 1: Install MongoDB

**Windows:**
- Download from [mongodb.com](https://www.mongodb.com/try/download/community)
- Install (runs as Windows service automatically)

**Mac:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux:**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

## Step 2: Start Backend (Terminal 1)

```bash
cd backend
npm install
npm run dev
```

✅ You should see: `Connected to MongoDB successfully`

## Step 3: Start Frontend (Terminal 2)

```bash
cd frontend
npm install
npm run dev
```

✅ Open: `http://localhost:5173`

## 🎉 Done! Now Use It:

1. **Upload a file**: `http://localhost:5173/admin/upload`
2. **Copy the download link** (e.g., `http://localhost:5173/download/abc123`)
3. **Paste it anywhere**: PDF, DOCX, Email, Website
4. **View leads**: `http://localhost:5173/admin/leads`

## 🔍 Check All Connections:

```bash
cd backend
npm run check
```

Should show all ✅ green checkmarks!

## 📋 What You Get:

- ✅ **Universal Link**: Works in PDF, DOCX, Email, anywhere!
- ✅ **Form Collection**: Collects user details before download
- ✅ **Auto Download**: File downloads after form submission
- ✅ **Lead Tracking**: All submissions saved to MongoDB
- ✅ **Excel Export**: Export all leads to Excel

That's it! Your system is ready! 🚀



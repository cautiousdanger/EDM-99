# 🚀 How to Start the Backend Server

## Step-by-Step Instructions

### 1. Open Terminal/Command Prompt

- **Windows:** Press `Win + R`, type `cmd`, press Enter
- **Mac:** Press `Cmd + Space`, type `Terminal`, press Enter
- **VS Code:** Press `` Ctrl + ` `` (backtick) to open integrated terminal

### 2. Navigate to Backend Folder

```bash
cd backend
```

If you're in the project root (`d:\edm`), this will work.

### 3. Install Dependencies (First Time Only)

```bash
npm install
```

Only needed the first time or after adding new packages.

### 4. Start the Server

```bash
npm run dev
```

### 5. What You Should See

```
✅ Connected to MongoDB successfully
   Database: file
   Host: localhost
🚀 Server Starting...
✅ Backend server running on http://localhost:5000
✅ API endpoints available at http://localhost:5000/api

📋 Available endpoints:
   - POST /api/upload - Upload a file
   - GET  /api/download/:fileId - Download a file
   - POST /api/leads - Submit lead form
   - GET  /api/leads - Get all leads
   - GET  /api/leads/export - Export leads to Excel

🔗 Make sure:
   1. MongoDB is running
   2. Frontend is running on http://localhost:5173
   3. CORS is configured to allow frontend requests
```

### 6. Keep This Terminal Open!

**IMPORTANT:** The backend server must keep running. Don't close this terminal!

### 7. Start Frontend in a NEW Terminal

Open a **new terminal window** and run:

```bash
cd frontend
npm run dev
```

## Troubleshooting

### "Cannot find module" errors

Run `npm install` in the backend folder.

### "MongoDB connection error"

Start MongoDB first:
- Windows: Usually runs automatically as a service
- Mac: `brew services start mongodb-community`
- Linux: `sudo systemctl start mongodb`

### Port 5000 already in use

Change the port in `backend/.env`:
```
PORT=5001
```

Then update `frontend/.env`:
```
VITE_API_URL=http://localhost:5001/api
```

## Quick Commands Reference

```bash
# Start backend
cd backend
npm run dev

# Start frontend (in new terminal)
cd frontend
npm run dev

# Check connections
cd backend
npm run check
```

That's it! Your backend should now be running! 🎉









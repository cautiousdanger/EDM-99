# Complete Setup Guide - Connect Everything Together

This guide will help you connect **Frontend ↔ Backend ↔ MongoDB** and get your EDM download system running.

## Prerequisites

1. **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
2. **MongoDB** - [Download](https://www.mongodb.com/try/download/community)

## Step 1: Install MongoDB

### Windows:
1. Download MongoDB Community Server from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Install it (default location: `C:\Program Files\MongoDB\Server\7.0\bin`)
3. MongoDB usually runs as a Windows service automatically
4. Verify it's running: Open Command Prompt and type `mongod --version`

### Mac:
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

### Linux:
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

## Step 2: Setup Backend (Connects to MongoDB)

1. **Navigate to backend folder:**
```bash
cd backend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create `.env` file:**
```bash
PORT=5000
MONGODB_URI=mongodb://localhost:27017/edm
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

4. **Start MongoDB** (if not running as service):
   - Windows: Usually runs automatically
   - Mac/Linux: `mongod` or `brew services start mongodb-community`

5. **Start backend server:**
```bash
npm run dev
```

You should see:
```
✅ Connected to MongoDB successfully
🚀 Server Starting...
✅ Backend server running on http://localhost:5000
```

## Step 3: Setup Frontend (Connects to Backend)

1. **Open a NEW terminal window** (keep backend running)

2. **Navigate to frontend folder:**
```bash
cd frontend
```

3. **Install dependencies:**
```bash
npm install
```

4. **Create `.env` file:**
```bash
VITE_API_URL=http://localhost:5000/api
```

5. **Start frontend server:**
```bash
npm run dev
```

You should see:
```
VITE v7.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
```

## Step 4: Verify All Connections

### Test Backend ↔ MongoDB:
- Backend console should show: `✅ Connected to MongoDB successfully`

### Test Frontend ↔ Backend:
1. Open browser: `http://localhost:5173`
2. Go to: `http://localhost:5173/admin/upload`
3. Upload a file
4. If you get a download link, **Frontend ↔ Backend** is connected! ✅

### Test Complete Flow:
1. Upload a file at `http://localhost:5173/admin/upload`
2. Copy the download link (e.g., `http://localhost:5173/download/abc123`)
3. Open that link in a new tab
4. Fill the form and submit
5. Check `http://localhost:5173/admin/leads` - you should see the lead! ✅

## Step 5: Using the Link Anywhere

Once you have a download link from the upload page, you can use it:

### In PDF (Adobe Acrobat):
1. Open your PDF
2. Go to Tools → Edit PDF → Link
3. Draw a button/area
4. In the Link Properties, choose "Open a web page"
5. Paste your link: `http://localhost:5173/download/abc123`
6. Save the PDF

### In DOCX (Microsoft Word):
1. Open your Word document
2. Select text or insert a shape
3. Right-click → Hyperlink
4. Paste your link: `http://localhost:5173/download/abc123`
5. Save the document

### In HTML/Web:
```html
<a href="http://localhost:5173/download/abc123">Get EDM</a>
```

### In Email:
Just paste the link directly in your email:
```
Download our EDM: http://localhost:5173/download/abc123
```

## Troubleshooting

### MongoDB Not Connecting:
```bash
# Check if MongoDB is running
# Windows:
net start MongoDB

# Mac/Linux:
brew services list  # Check if mongodb-community is started
# Or:
ps aux | grep mongod
```

### Backend Not Starting:
- Check if port 5000 is already in use
- Verify MongoDB is running
- Check `.env` file exists in backend folder

### Frontend Can't Connect to Backend:
- Make sure backend is running on port 5000
- Check `.env` file in frontend has: `VITE_API_URL=http://localhost:5000/api`
- Check browser console for CORS errors

### CORS Errors:
- Backend CORS is configured to allow `http://localhost:5173`
- If using different port, update `FRONTEND_URL` in backend `.env`

## Production Deployment

For production, update these in `.env` files:

**Backend `.env`:**
```
PORT=5000
MONGODB_URI=mongodb://your-production-mongodb-uri
FRONTEND_URL=https://your-frontend-domain.com
```

**Frontend `.env`:**
```
VITE_API_URL=https://your-backend-api.com/api
```

## Quick Start Commands

```bash
# Terminal 1 - Backend
cd backend
npm install
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm install
npm run dev

# Terminal 3 - MongoDB (if not running as service)
mongod
```

## Connection Diagram

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   Frontend  │ ◄─────► │   Backend   │ ◄─────► │  MongoDB    │
│  (React)    │  HTTP   │  (Express)  │  ODM    │  (Database)  │
│ Port 5173   │         │  Port 5000  │         │  Port 27017 │
└─────────────┘         └─────────────┘         └─────────────┘
     │                        │
     │                        │
     └────────────────────────┘
          API Calls
          (Axios)
```

All three are now connected! 🎉



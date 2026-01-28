# 🔌 Complete Connection Guide

This document explains how **Frontend ↔ Backend ↔ MongoDB** are all connected together.

## Connection Flow

```
┌─────────────────┐
│   User Clicks   │
│  Download Link  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│    Frontend     │ ◄─────► │     Backend     │ ◄─────► │    MongoDB      │
│   (React App)   │  HTTP   │  (Express API)  │  ODM    │   (Database)    │
│  Port: 5173     │  API    │  Port: 5000     │         │  Port: 27017    │
└─────────────────┘         └─────────────────┘         └─────────────────┘
         │                         │                              │
         │                         │                              │
         └─────────────────────────┴──────────────────────────────┘
                    All Three Connected Together!
```

## How Each Connection Works

### 1. Frontend ↔ Backend Connection

**Configuration:**
- Frontend `.env`: `VITE_API_URL=http://localhost:5000/api`
- Backend CORS: Configured to allow `http://localhost:5173`

**How it works:**
1. Frontend makes HTTP requests using Axios
2. Requests go to: `http://localhost:5000/api/*`
3. Backend processes requests and sends JSON responses
4. CORS middleware allows frontend to access backend

**Example:**
```javascript
// Frontend code (DownloadForm.jsx)
const API_URL = 'http://localhost:5000/api';
axios.post(`${API_URL}/leads`, formData);
```

### 2. Backend ↔ MongoDB Connection

**Configuration:**
- Backend `.env`: `MONGODB_URI=mongodb://localhost:27017/edm`
- Mongoose ODM handles the connection

**How it works:**
1. Backend connects to MongoDB on startup
2. Mongoose models (Lead, File) interact with database
3. All data is stored in MongoDB collections
4. Connection is persistent and auto-reconnects

**Example:**
```javascript
// Backend code (server.js)
mongoose.connect(MONGODB_URI);
const lead = new Lead({ ... });
await lead.save(); // Saves to MongoDB
```

### 3. Complete Flow Example

**User clicks download link:**
```
1. User clicks: http://localhost:5173/download/abc123
   ↓
2. Frontend shows form (React component)
   ↓
3. User submits form
   ↓
4. Frontend → Backend: POST /api/leads
   ↓
5. Backend → MongoDB: Save lead data
   ↓
6. Backend → Frontend: Return success + download URL
   ↓
7. Frontend → Backend: GET /api/download/abc123
   ↓
8. Backend → Frontend: Send file
   ↓
9. File downloads to user's computer
```

## Verification

### Check All Connections:

```bash
cd backend
npm run check
```

**Expected Output:**
```
🔍 Checking Connections...

✅ MongoDB: Connected
   Database: edm
✅ Backend: Running
   URL: http://localhost:5000
✅ Frontend: Running
   URL: http://localhost:5173

📊 Summary:
   MongoDB: ✅
   Backend:  ✅
   Frontend: ✅

🎉 All systems connected and ready!
```

## Troubleshooting Connections

### Frontend Can't Reach Backend

**Symptoms:**
- CORS errors in browser console
- Network errors when submitting form

**Fix:**
1. Check backend is running: `npm run dev` in backend folder
2. Check `.env` in frontend: `VITE_API_URL=http://localhost:5000/api`
3. Check CORS in backend `server.js` allows frontend URL

### Backend Can't Connect to MongoDB

**Symptoms:**
- `MongoDB connection error` in backend console
- Database operations fail

**Fix:**
1. Start MongoDB: `mongod` (or check Windows service)
2. Check `.env` in backend: `MONGODB_URI=mongodb://localhost:27017/edm`
3. Verify MongoDB is running: `mongosh` or `mongo`

### All Three Not Connected

**Checklist:**
- [ ] MongoDB is running (port 27017)
- [ ] Backend is running (port 5000)
- [ ] Frontend is running (port 5173)
- [ ] All `.env` files are configured correctly
- [ ] No firewall blocking ports
- [ ] Run `npm run check` in backend folder

## Environment Variables

### Backend `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/edm
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Frontend `.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

## Production Configuration

For production, update URLs:

**Backend `.env`:**
```env
MONGODB_URI=mongodb://your-production-mongodb-uri
FRONTEND_URL=https://your-frontend-domain.com
```

**Frontend `.env`:**
```env
VITE_API_URL=https://your-backend-api.com/api
```

## Summary

✅ **Frontend ↔ Backend**: HTTP API calls (Axios)
✅ **Backend ↔ MongoDB**: Mongoose ODM connection
✅ **All Three**: Working together seamlessly!

The link you generate works because:
1. Frontend serves the form page
2. Backend handles form submission and file download
3. MongoDB stores all lead data

Everything is connected! 🎉



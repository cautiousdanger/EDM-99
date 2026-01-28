# 🔧 Troubleshooting Guide

## Error: `ERR_CONNECTION_REFUSED` on port 5000

This means the **backend server is not running**.

### Solution:

1. **Open a terminal/command prompt**

2. **Navigate to backend folder:**
```bash
cd backend
```

3. **Start the backend server:**
```bash
npm run dev
```

You should see:
```
✅ Connected to MongoDB successfully
🚀 Server Starting...
✅ Backend server running on http://localhost:5000
```

4. **Keep this terminal open** - the backend must stay running!

5. **In a different terminal, start the frontend:**
```bash
cd frontend
npm run dev
```

## Quick Checklist

- [ ] MongoDB is running (check with `mongod --version` or start it)
- [ ] Backend is running (`npm run dev` in backend folder)
- [ ] Frontend is running (`npm run dev` in frontend folder)
- [ ] Backend shows: `✅ Backend server running on http://localhost:5000`
- [ ] Frontend `.env` has: `VITE_API_URL=http://localhost:5000/api`

## Common Issues

### Issue 1: Port 5000 already in use

**Error:** `EADDRINUSE: address already in use :::5000`

**Solution:**
- Find what's using port 5000 and stop it
- Or change port in backend `.env`: `PORT=5001`
- Update frontend `.env`: `VITE_API_URL=http://localhost:5001/api`

### Issue 2: MongoDB not running

**Error:** `MongoDB connection error`

**Solution:**
- Windows: Check if MongoDB service is running
- Mac/Linux: Start MongoDB with `mongod` or `brew services start mongodb-community`

### Issue 3: CORS errors

**Error:** `CORS policy` in browser console

**Solution:**
- Check backend `server.js` has CORS configured
- Verify `FRONTEND_URL` in backend `.env` matches your frontend URL

### Issue 4: Wrong API URL

**Error:** Requests going to wrong URL

**Solution:**
- Check `frontend/.env` file exists
- Should contain: `VITE_API_URL=http://localhost:5000/api`
- Restart frontend after changing `.env`

## Verify Everything is Working

Run this in the backend folder:
```bash
npm run check
```

Should show all ✅ green checkmarks!

## Still Having Issues?

1. Check backend terminal for error messages
2. Check browser console (F12) for detailed errors
3. Verify all three are running:
   - MongoDB (port 27017)
   - Backend (port 5000)
   - Frontend (port 5173)



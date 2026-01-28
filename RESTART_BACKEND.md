# 🔄 RESTART BACKEND SERVER - Required!

## The Issue
The backend server is still using the old `FRONTEND_URL` (port 5173) from when it started. Even though we updated the `.env` file to use port 3000, the running server has the old value cached in memory.

## Solution: Restart the Backend

### Step 1: Stop the Backend Server
1. Go to the terminal window where the backend is running
2. Press `Ctrl+C` to stop it
3. Wait for it to fully stop

### Step 2: Restart the Backend Server
```powershell
cd backend
npm start
```

### Step 3: Verify It's Using the Correct Port
When the server starts, check the console output. You should see it's using port 5000 and the frontend URL should be port 3000 (though this might not be displayed in the current startup message).

### Step 4: Test Link Generation
After restarting:
1. Generate a new link using your Link Generator
2. The new link should automatically use port 3000
3. Test the link - it should work!

## Why This Happens
- Environment variables are loaded when the server starts
- The `.env` file is read once at startup
- If you change the `.env` file while the server is running, the changes won't take effect until you restart

## Quick Verification
After restarting, you can verify the environment variable is correct by:
1. Generating a new link
2. Check if the generated link uses port 3000 (not 5173)

---

**IMPORTANT:** You must restart the backend server for new links to use the correct port!


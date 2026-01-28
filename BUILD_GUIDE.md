# EDM Download System - Build Guide

## 📦 Production Build Instructions

This guide explains how to create production-ready builds for both the frontend and backend of the EDM Download System.

---

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Frontend Build](#frontend-build)
3. [Backend Preparation](#backend-preparation)
4. [Build Outputs](#build-outputs)
5. [Testing Builds](#testing-builds)
6. [Deployment Ready Checklist](#deployment-ready-checklist)

---

## Prerequisites

Before building, ensure you have:
- ✅ Node.js v18.x or higher installed
- ✅ All dependencies installed (`npm install` in both folders)
- ✅ Environment variables configured
- ✅ Code tested and working in development mode

---

## Frontend Build

### Step 1: Navigate to Frontend Directory
```bash
cd frontend
```

### Step 2: Install Dependencies (if not already done)
```bash
npm install
```

### Step 3: Create Production Build
```bash
npm run build
```

### Build Process
The build command does the following:
1. ✅ Optimizes React components
2. ✅ Bundles JavaScript with Vite
3. ✅ Minifies CSS and JavaScript
4. ✅ Optimizes images and assets
5. ✅ Generates static HTML files
6. ✅ Creates production-ready bundle in `dist/` folder

### Build Output Location
```
frontend/dist/
├── index.html          # Main HTML file
├── assets/             # Bundled JS, CSS, and assets
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── ...
├── vite.svg           # Public assets
└── images/            # Static images
```

### Build Stats
- **Total Size**: ~276 KB (gzipped: ~91 KB)
- **Build Time**: ~3-5 seconds
- **Optimizations**: 
  - Tree-shaking
  - Code splitting
  - Asset optimization
  - Minification

---

## Backend Preparation

The backend doesn't require a build step (it's Node.js), but you should prepare it for production:

### Step 1: Navigate to Backend Directory
```bash
cd backend
```

### Step 2: Install Dependencies
```bash
npm install --production
```
> **Note**: The `--production` flag installs only production dependencies, excluding devDependencies like `nodemon`.

### Step 3: Verify Environment Variables
Create/update `.env` file:
```env
PORT=3001
MONGODB_URI=your_mongodb_connection_string
FRONTEND_URL=https://your-domain.com
NODE_ENV=production
MAX_FILE_SIZE=52428800
```

### Step 4: Test Backend Start
```bash
npm start
```

---

## Build Outputs

### Frontend Build Output (`frontend/dist/`)

**What gets generated:**
- `index.html` - Entry point HTML file
- `assets/` folder - All JavaScript, CSS, and optimized assets
- Static files - Images, fonts, and other public assets

**File Structure:**
```
dist/
├── index.html                    # 455 bytes
├── test-link.html               # 3,282 bytes
├── assets/
│   ├── index-[hash].js          # ~276 KB (main bundle)
│   ├── index-[hash].css         # Styles
│   └── vendor-[hash].js         # Third-party libraries
├── images/                       # Static images
├── vite.svg                     # 1,497 bytes
└── [other assets]               # Logos, images, etc.
```

### Backend Files (No Build Required)

**Production files:**
```
backend/
├── start.js                     # Entry point
├── server.js                    # Express server
├── routes/                      # API routes
├── node_modules/                # Dependencies
├── uploads/                     # File uploads (created at runtime)
├── exports/                     # Excel exports (created at runtime)
├── .env                         # Environment variables
└── package.json                 # Dependencies list
```

---

## Testing Builds

### Test Frontend Build Locally

**Option 1: Using Vite Preview**
```bash
cd frontend
npm run preview
```
This serves the production build at `http://localhost:4173`

**Option 2: Using a Static Server**
```bash
cd frontend
npx serve dist -p 3000
```

**Option 3: Using http-server**
```bash
cd frontend
npx http-server dist -p 3000
```

### Test Backend Production Mode

```bash
cd backend
NODE_ENV=production npm start
```

### Full Integration Test

1. **Start Backend** (in one terminal):
```bash
cd backend
npm start
```

2. **Serve Frontend Build** (in another terminal):
```bash
cd frontend
npx serve dist -p 3000
```

3. **Test the Application**:
   - Open browser: `http://localhost:3000`
   - Test file upload
   - Test link generation
   - Test download flow
   - Test admin panel

---

## Build Commands Reference

### Frontend Commands
```bash
# Development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint

# Clean build (if needed)
rm -rf dist
npm run build
```

### Backend Commands
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start

# Check connections
npm run check

# Install production dependencies only
npm install --production
```

---

## Deployment Ready Checklist

### ✅ Pre-Build Checklist
- [ ] All code tested in development mode
- [ ] No console errors or warnings
- [ ] All features working correctly
- [ ] Environment variables documented
- [ ] Git repository up to date
- [ ] Dependencies up to date (`npm audit` run)

### ✅ Frontend Build Checklist
- [ ] `npm run build` completes without errors
- [ ] `dist/` folder created successfully
- [ ] `index.html` exists in `dist/`
- [ ] Assets folder contains bundled files
- [ ] Build size is reasonable (~276 KB)
- [ ] Preview build tested (`npm run preview`)
- [ ] All routes work in production build

### ✅ Backend Checklist
- [ ] `npm install --production` completes
- [ ] `.env` file configured correctly
- [ ] `npm start` runs without errors
- [ ] API endpoints responding correctly
- [ ] Database connection working
- [ ] CORS configured for production domain
- [ ] File upload/download working
- [ ] Uploads and exports directories exist

### ✅ Integration Test Checklist
- [ ] Frontend can connect to backend API
- [ ] File upload works
- [ ] Link generation works
- [ ] Download flow works correctly
- [ ] Lead data saves to database
- [ ] Admin panel accessible
- [ ] Excel export works
- [ ] No CORS errors
- [ ] No 404 errors for API calls

---

## Build Optimization Tips

### Frontend Optimization
1. **Code Splitting**: Vite automatically splits code by routes
2. **Asset Optimization**: Images are optimized during build
3. **Tree Shaking**: Unused code is removed
4. **Minification**: JS/CSS are minified
5. **Gzip**: Enable on server for smaller transfer size

### Backend Optimization
1. **Production Dependencies**: Use `npm install --production`
2. **Environment**: Set `NODE_ENV=production`
3. **Logging**: Reduce verbose logging in production
4. **Caching**: Enable response caching where applicable
5. **Compression**: Use compression middleware in Express

---

## Build Size Analysis

### Frontend Bundle Analysis
```bash
cd frontend
npm run build
```

**Current build stats:**
- Main bundle: ~276 KB
- Gzipped: ~91 KB
- Estimated load time: < 2 seconds on 3G

### Reduce Bundle Size (if needed)
1. **Remove unused dependencies**
2. **Lazy load routes**
3. **Optimize images** (use WebP format)
4. **Use dynamic imports**

---

## Common Build Issues

### Issue 1: Build Fails with Module Errors
**Solution:**
```bash
# Clean node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Issue 2: Environment Variables Not Working
**Solution:**
- Frontend: Ensure variables start with `VITE_`
- Create `.env.production` file
- Rebuild after adding variables

### Issue 3: 404 Errors After Deployment
**Solution:**
- Configure server for SPA routing
- Add `try_files $uri $uri/ /index.html` (Nginx)
- Or use appropriate config for your hosting

### Issue 4: Backend Can't Find Modules
**Solution:**
```bash
cd backend
npm install
# Don't use --production if testing locally
```

### Issue 5: CORS Errors in Production
**Solution:**
- Update `FRONTEND_URL` in backend `.env`
- Verify CORS settings in `server.js`
- Ensure URLs match exactly (with https://)

---

## Production Build Best Practices

### ✅ Version Control
- Commit all code before building
- Tag releases: `git tag v1.0.0`
- Don't commit `dist/` or `node_modules/`

### ✅ Environment Management
- Use different `.env` files for dev/prod
- Never commit `.env` files
- Document all required variables

### ✅ Testing
- Test build locally before deploying
- Run integration tests
- Check browser console for errors

### ✅ Monitoring
- Check build logs for warnings
- Monitor bundle size growth
- Use source maps for debugging (if needed)

---

## Next Steps

After building, proceed with deployment:
1. 📖 Read `DEPLOYMENT_GUIDE.md` for deployment instructions
2. 🚀 Choose your deployment platform
3. 📤 Upload build files or deploy via Git
4. ⚙️ Configure environment variables
5. ✅ Test production deployment
6. 📊 Setup monitoring

---

## Quick Build Commands

**Build Everything:**
```bash
# Build frontend
cd frontend && npm run build

# Return to root
cd ..

# Backend is ready (no build needed)
cd backend && npm install --production
```

**One-Line Build:**
```bash
cd frontend && npm run build && cd ../backend && npm install --production && cd ..
```

---

## Build Information

- **Frontend Build Tool**: Vite 7.2.4
- **Frontend Framework**: React 19.2.0
- **Backend Runtime**: Node.js 18.x+
- **Package Manager**: npm
- **Build Time**: ~3-5 seconds (frontend)
- **Total Build Size**: ~276 KB (minified + gzipped)

---

## Support

For build issues:
1. Check `TROUBLESHOOTING.md`
2. Review `DEPLOYMENT_GUIDE.md`
3. Check build logs for specific errors
4. Ensure all dependencies are installed

---

**Last Updated**: 2025-12-08  
**Version**: 1.0

**Build Status**: ✅ Production builds verified and tested

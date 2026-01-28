# EDM Download System - Cloud Deployment Guide

## Table of Contents
1. [System Requirements](#system-requirements)
2. [Prerequisites](#prerequisites)
3. [Cloud Hosting Options](#cloud-hosting-options)
4. [Pre-Deployment Checklist](#pre-deployment-checklist)
5. [Deployment Steps](#deployment-steps)
6. [Configuration](#configuration)
7. [Environment Variables](#environment-variables)
8. [Database Setup](#database-setup)
9. [Domain & SSL Configuration](#domain--ssl-configuration)
10. [Post-Deployment](#post-deployment)
11. [Troubleshooting](#troubleshooting)

---

## System Requirements

### Backend Requirements
- **Node.js**: Version 18.x or higher
- **MongoDB**: Version 5.0 or higher (or MongoDB Atlas cloud database)
- **RAM**: Minimum 512MB (1GB recommended)
- **Storage**: Minimum 1GB for application files and uploads
- **Port**: Backend requires port 3001 (or configurable via environment variable)

### Frontend Requirements
- **Node.js**: Version 18.x or higher (for build process)
- **RAM**: Minimum 512MB (1GB recommended)
- **Storage**: Minimum 500MB for build files
- **Port**: Frontend requires port 3000 (or configurable via environment variable)

### Network Requirements
- **HTTPS**: Required for production (SSL certificate)
- **Domain**: Custom domain or subdomain
- **Firewall**: Ports 80 (HTTP) and 443 (HTTPS) must be open

---

## Prerequisites

### Required Accounts
- Cloud hosting provider account (AWS, Heroku, DigitalOcean, Vercel, etc.)
- MongoDB Atlas account (for cloud database) OR MongoDB installation
- Domain name (optional but recommended)
- Git repository (GitHub, GitLab, Bitbucket)

### Required Tools
- Git installed locally
- Node.js and npm installed locally
- MongoDB client (if using self-hosted MongoDB)
- SSH access to server (for VPS deployment)

---

## Cloud Hosting Options

### Option 1: Vercel (Frontend) + Railway/Render (Backend) - Recommended
- **Frontend**: Vercel (free tier available, automatic deployments)
- **Backend**: Railway or Render (free tier available)
- **Database**: MongoDB Atlas (free tier available)
- **Best for**: Quick deployment, automatic SSL, easy scaling

### Option 2: Heroku (Full Stack)
- **Frontend & Backend**: Heroku
- **Database**: MongoDB Atlas or Heroku addon
- **Best for**: Simple deployment, managed services
- **Note**: Heroku free tier discontinued, paid plans required

### Option 3: AWS (EC2 + S3)
- **Frontend**: AWS Amplify or S3 + CloudFront
- **Backend**: EC2 instance
- **Database**: MongoDB Atlas or DocumentDB
- **Best for**: Enterprise scale, full control

### Option 4: DigitalOcean App Platform
- **Frontend & Backend**: DigitalOcean App Platform
- **Database**: DigitalOcean Managed MongoDB
- **Best for**: Simple deployment, good pricing

### Option 5: VPS (DigitalOcean, Linode, AWS EC2)
- **Full Control**: Deploy both frontend and backend on VPS
- **Database**: MongoDB Atlas or self-hosted MongoDB
- **Best for**: Full control, cost-effective

---

## Pre-Deployment Checklist

- [ ] Code is committed to Git repository
- [ ] All environment variables documented
- [ ] MongoDB database created (local or Atlas)
- [ ] Domain name purchased (optional)
- [ ] Cloud hosting account created
- [ ] Backend API URL determined
- [ ] Frontend build tested locally
- [ ] All dependencies installed and working
- [ ] File upload directory permissions set
- [ ] CORS configuration updated for production domain

---

## Deployment Steps

### Method 1: Deploy to Vercel (Frontend) + Railway (Backend)

#### Step 1: Prepare Backend for Deployment

1. **Create `railway.json` or `Procfile`** (for Railway):
```json
{
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "npm start",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

2. **Create `Procfile`** (alternative for Heroku/Railway):
```
web: node start.js
```

3. **Update `package.json` scripts** (if needed):
```json
{
  "scripts": {
    "start": "node start.js",
    "dev": "nodemon start.js"
  }
}
```

#### Step 2: Deploy Backend to Railway

1. Go to [railway.app](https://railway.app) and sign up/login
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Railway will auto-detect Node.js
5. Add environment variables (see Environment Variables section)
6. Set `PORT` environment variable (Railway will auto-assign, use `process.env.PORT`)
7. Deploy

#### Step 3: Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com) and sign up/login
2. Click "New Project" → Import Git Repository
3. Select your repository
4. Set root directory to `frontend`
5. Configure build settings:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
6. Add environment variables:
   - `VITE_API_URL`: Your Railway backend URL (e.g., `https://your-app.railway.app/api`)
7. Deploy

#### Step 4: Configure MongoDB Atlas

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create free cluster
3. Create database user
4. Whitelist IP addresses (0.0.0.0/0 for all, or specific IPs)
5. Get connection string
6. Add to backend environment variables as `MONGODB_URI`

---

### Method 2: Deploy to Heroku (Full Stack)

#### Step 1: Prepare for Heroku

1. **Install Heroku CLI**: [devcenter.heroku.com/articles/heroku-cli](https://devcenter.heroku.com/articles/heroku-cli)

2. **Login to Heroku**:
```bash
heroku login
```

#### Step 2: Deploy Backend

1. **Navigate to backend directory**:
```bash
cd backend
```

2. **Create Heroku app**:
```bash
heroku create your-app-backend
```

3. **Set environment variables**:
```bash
heroku config:set MONGODB_URI=your_mongodb_connection_string
heroku config:set PORT=5000
heroku config:set FRONTEND_URL=https://your-frontend-domain.com
```

4. **Deploy**:
```bash
git init
git add .
git commit -m "Initial commit"
heroku git:remote -a your-app-backend
git push heroku main
```

#### Step 3: Deploy Frontend

1. **Navigate to frontend directory**:
```bash
cd frontend
```

2. **Create Heroku app**:
```bash
heroku create your-app-frontend
```

3. **Add buildpack**:
```bash
heroku buildpacks:add heroku/nodejs
heroku buildpacks:add https://github.com/heroku/heroku-buildpack-static
```

4. **Create `static.json`** in frontend root:
```json
{
  "root": "dist",
  "clean_urls": true,
  "routes": {
    "/**": "index.html"
  }
}
```

5. **Set environment variables**:
```bash
heroku config:set VITE_API_URL=https://your-app-backend.herokuapp.com/api
```

6. **Update `package.json`**:
```json
{
  "scripts": {
    "build": "vite build",
    "start": "npm run build && npx serve -s dist -p $PORT"
  }
}
```

7. **Deploy**:
```bash
git add .
git commit -m "Deploy frontend"
git push heroku main
```

---

### Method 3: Deploy to VPS (DigitalOcean, AWS EC2, etc.)

#### Step 1: Server Setup

1. **Create VPS instance** (Ubuntu 22.04 recommended)
2. **SSH into server**:
```bash
ssh root@your-server-ip
```

3. **Update system**:
```bash
apt update && apt upgrade -y
```

4. **Install Node.js**:
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs
```

5. **Install MongoDB** (if not using Atlas):
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | tee /etc/apt/sources.list.d/mongodb-org-6.0.list
apt update
apt install -y mongodb-org
systemctl start mongod
systemctl enable mongod
```

6. **Install PM2** (process manager):
```bash
npm install -g pm2
```

7. **Install Nginx** (reverse proxy):
```bash
apt install -y nginx
```

#### Step 2: Deploy Backend

1. **Clone repository**:
```bash
cd /var/www
git clone https://github.com/your-username/your-repo.git
cd your-repo/backend
npm install
```

2. **Create environment file**:
```bash
nano .env
```
Add:
```
PORT=3001
MONGODB_URI=mongodb://localhost:27017/file
FRONTEND_URL=https://your-domain.com
NODE_ENV=production
```

3. **Start with PM2**:
```bash
pm2 start start.js --name edm-backend
pm2 save
pm2 startup
```

#### Step 3: Deploy Frontend

1. **Build frontend**:
```bash
cd /var/www/your-repo/frontend
npm install
npm run build
```

2. **Configure Nginx**:
```bash
nano /etc/nginx/sites-available/edm-frontend
```

Add configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    root /var/www/your-repo/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

3. **Enable site**:
```bash
ln -s /etc/nginx/sites-available/edm-frontend /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

4. **Setup SSL with Let's Encrypt**:
```bash
apt install certbot python3-certbot-nginx
certbot --nginx -d your-domain.com -d www.your-domain.com
```

#### Step 4: Configure Firewall

```bash
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

---

## Configuration

### Backend Configuration

#### Update `backend/start.js`:
```javascript
const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0';
const FRONTEND_URL = process.env.FRONTEND_URL || 'https://your-domain.com';
```

#### Update `backend/server.js` CORS:
```javascript
const frontendUrls = [
  process.env.FRONTEND_URL,
  'https://your-domain.com',
  'https://www.your-domain.com'
];
```

### Frontend Configuration

#### Update `frontend/vite.config.js`:
```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: process.env.PORT || 3000,
    strictPort: false
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets'
  }
})
```

#### Create `frontend/.env.production`:
```
VITE_API_URL=https://your-backend-domain.com/api
```

---

## Environment Variables

### Backend Environment Variables

Create `.env` file in `backend/` directory:

```env
# Server Configuration
PORT=3001
HOST=0.0.0.0
NODE_ENV=production

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/file?retryWrites=true&w=majority

# Frontend URL (for CORS and link generation)
FRONTEND_URL=https://your-domain.com

# Optional: File Upload Settings
MAX_FILE_SIZE=52428800
UPLOAD_DIR=./uploads
EXPORT_DIR=./exports
```

### Frontend Environment Variables

Create `.env.production` file in `frontend/` directory:

```env
# Backend API URL
VITE_API_URL=https://your-backend-domain.com/api
```

### Setting Environment Variables on Cloud Platforms

#### Railway:
1. Go to your project → Variables tab
2. Add each variable

#### Heroku:
```bash
heroku config:set VARIABLE_NAME=value
```

#### Vercel:
1. Go to project → Settings → Environment Variables
2. Add variables for Production, Preview, and Development

#### VPS:
```bash
# Edit .env file
nano /var/www/your-repo/backend/.env
```

---

## Database Setup

### Option 1: MongoDB Atlas (Recommended for Cloud)

1. **Create Account**: [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. **Create Cluster**: Choose free tier (M0)
3. **Create Database User**:
   - Username: `edmuser`
   - Password: Generate strong password
4. **Network Access**:
   - Add IP: `0.0.0.0/0` (all IPs) for cloud deployment
   - Or add specific IPs for security
5. **Get Connection String**:
   - Click "Connect" → "Connect your application"
   - Copy connection string
   - Replace `<password>` with your password
   - Format: `mongodb+srv://username:password@cluster.mongodb.net/file?retryWrites=true&w=majority`

### Option 2: Self-Hosted MongoDB

1. **Install MongoDB** on your VPS (see VPS deployment steps)
2. **Create Database**:
```bash
mongo
use file
db.createCollection('files')
db.createCollection('leads')
```

3. **Connection String**: `mongodb://localhost:27017/file`

---

## Domain & SSL Configuration

### Step 1: Point Domain to Server

1. **Get Server IP** from your hosting provider
2. **Update DNS Records**:
   - Type: A Record
   - Name: @ (or subdomain like `app`)
   - Value: Your server IP
   - TTL: 3600

### Step 2: Setup SSL Certificate

#### Using Let's Encrypt (Free):
```bash
apt install certbot python3-certbot-nginx
certbot --nginx -d your-domain.com -d www.your-domain.com
```

#### Auto-renewal:
```bash
certbot renew --dry-run
# Add to crontab: 0 0 * * * certbot renew
```

### Step 3: Update Nginx Configuration for HTTPS

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    root /var/www/your-repo/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## Post-Deployment

### Step 1: Verify Deployment

1. **Check Backend Health**:
```bash
curl https://your-backend-domain.com/api/health
```

2. **Check Frontend**:
   - Visit: `https://your-domain.com`
   - Should load the application

3. **Test File Upload**:
   - Go to generate link page
   - Upload a test file
   - Verify link generation

4. **Test Download Flow**:
   - Use generated link
   - Fill form
   - Verify download works
   - Check leads in admin panel

### Step 2: Monitor Application

#### Using PM2 (VPS):
```bash
pm2 status
pm2 logs edm-backend
pm2 monit
```

#### Using Cloud Platform Dashboards:
- Railway: View logs in dashboard
- Heroku: `heroku logs --tail`
- Vercel: View logs in dashboard

### Step 3: Setup Monitoring

1. **Uptime Monitoring**: Use UptimeRobot (free) or Pingdom
2. **Error Tracking**: Consider Sentry (free tier available)
3. **Analytics**: Google Analytics or similar

---

## Troubleshooting

### Common Issues

#### Issue 1: CORS Errors
**Solution**: 
- Check `FRONTEND_URL` in backend environment variables
- Verify CORS configuration in `server.js`
- Ensure frontend URL matches exactly (including https://)

#### Issue 2: Database Connection Failed
**Solution**:
- Verify `MONGODB_URI` is correct
- Check MongoDB Atlas network access (IP whitelist)
- Verify database user credentials
- Check if MongoDB service is running (for self-hosted)

#### Issue 3: File Upload Not Working
**Solution**:
- Check file upload directory permissions
- Verify `MAX_FILE_SIZE` setting
- Check disk space on server
- Verify multer configuration

#### Issue 4: Frontend Can't Connect to Backend
**Solution**:
- Verify `VITE_API_URL` in frontend environment variables
- Check backend is running and accessible
- Verify CORS allows frontend origin
- Check firewall rules

#### Issue 5: 404 Errors on Refresh
**Solution** (VPS with Nginx):
- Ensure Nginx config has `try_files $uri $uri/ /index.html;`
- Verify React Router is configured correctly

#### Issue 6: Port Already in Use
**Solution**:
```bash
# Find process using port
lsof -i :3001
# Kill process
kill -9 <PID>
```

### Debug Commands

#### Check Backend Logs:
```bash
# PM2
pm2 logs edm-backend

# Heroku
heroku logs --tail

# Railway
# View in dashboard
```

#### Check Frontend Build:
```bash
cd frontend
npm run build
# Check for errors
```

#### Test API Endpoints:
```bash
# Health check
curl https://your-backend-domain.com/api/health

# Test upload
curl -X POST https://your-backend-domain.com/api/upload \
  -F "file=@test.pdf"
```

---

## Security Checklist

- [ ] Use HTTPS (SSL certificate installed)
- [ ] Environment variables set (not hardcoded)
- [ ] MongoDB connection string secured
- [ ] CORS configured for specific domains (not *)
- [ ] File upload size limits set
- [ ] Input validation on all forms
- [ ] Error messages don't expose sensitive info
- [ ] Firewall configured (only necessary ports open)
- [ ] Regular backups of database
- [ ] Keep dependencies updated
- [ ] Use strong database passwords
- [ ] Enable MongoDB authentication
- [ ] Restrict MongoDB network access

---

## Backup Strategy

### Database Backup (MongoDB Atlas)
- Automatic backups enabled in Atlas dashboard
- Manual backup: Use `mongodump` command

### Application Backup
- Code: Git repository
- Uploaded files: Regular backup of `uploads/` directory
- Exports: Backup `exports/` directory

### Backup Script Example:
```bash
#!/bin/bash
# Backup script
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --uri="your_mongodb_uri" --out=/backups/db_$DATE
tar -czf /backups/uploads_$DATE.tar.gz /var/www/your-repo/backend/uploads
```

---

## Scaling Considerations

### Horizontal Scaling
- Use load balancer for multiple backend instances
- Use CDN for frontend static files
- Use MongoDB replica set for database

### Vertical Scaling
- Increase server resources (RAM, CPU)
- Optimize database queries
- Use caching (Redis) for frequently accessed data

### File Storage
- Consider moving uploads to cloud storage (AWS S3, Cloudinary)
- Update upload route to use cloud storage

---

## Maintenance

### Regular Tasks
1. **Update Dependencies**: Monthly security updates
2. **Monitor Logs**: Check for errors daily
3. **Database Cleanup**: Archive old leads periodically
4. **Disk Space**: Monitor upload directory size
5. **Backup Verification**: Test backups monthly

### Update Deployment Process
1. Pull latest code: `git pull origin main`
2. Install dependencies: `npm install`
3. Build frontend: `npm run build` (in frontend directory)
4. Restart backend: `pm2 restart edm-backend` (or platform restart)
5. Verify deployment: Test all features

---

## Support & Resources

### Documentation
- Node.js: [nodejs.org/docs](https://nodejs.org/docs)
- MongoDB: [docs.mongodb.com](https://docs.mongodb.com)
- React: [react.dev](https://react.dev)
- Vite: [vitejs.dev](https://vitejs.dev)

### Cloud Platform Docs
- Railway: [docs.railway.app](https://docs.railway.app)
- Vercel: [vercel.com/docs](https://vercel.com/docs)
- Heroku: [devcenter.heroku.com](https://devcenter.heroku.com)
- DigitalOcean: [docs.digitalocean.com](https://docs.digitalocean.com)

---

## Quick Reference

### Production URLs Format
- **Frontend**: `https://your-domain.com`
- **Backend API**: `https://your-backend-domain.com/api`
- **Health Check**: `https://your-backend-domain.com/api/health`

### Important Files
- `backend/.env` - Backend environment variables
- `frontend/.env.production` - Frontend production environment
- `backend/start.js` - Backend entry point
- `frontend/vite.config.js` - Frontend build configuration
- `backend/server.js` - Backend server configuration

### Key Commands
```bash
# Backend
npm start          # Start backend
npm run dev        # Development mode

# Frontend
npm run build      # Build for production
npm run dev        # Development server

# PM2 (VPS)
pm2 start start.js --name edm-backend
pm2 restart edm-backend
pm2 stop edm-backend
pm2 logs edm-backend
```

---

## Deployment Checklist Summary

### Pre-Deployment
- [ ] Code tested locally
- [ ] Environment variables documented
- [ ] Database created and accessible
- [ ] Git repository up to date
- [ ] Build process tested

### Deployment
- [ ] Backend deployed and running
- [ ] Frontend deployed and accessible
- [ ] Environment variables set
- [ ] Database connected
- [ ] CORS configured correctly

### Post-Deployment
- [ ] Health check passes
- [ ] File upload works
- [ ] Download flow works
- [ ] Leads saving correctly
- [ ] Admin panel accessible
- [ ] SSL certificate installed
- [ ] Monitoring setup

---

**Last Updated**: 2025-01-05
**Version**: 1.0




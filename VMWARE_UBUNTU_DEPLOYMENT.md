# 🚀 VMware Ubuntu Deployment Guide - EDM Download System

## Complete Step-by-Step Deployment for Ubuntu on VMware

**Target Platform**: VMware with Ubuntu Server/Desktop  
**Application**: EDM Download System (React Frontend + Node.js Backend)  
**Date**: 2025-12-08

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Ubuntu System Setup](#ubuntu-system-setup)
3. [Transfer Files from Windows to Ubuntu](#transfer-files-from-windows-to-ubuntu)
4. [Install Required Software](#install-required-software)
5. [Setup MongoDB](#setup-mongodb)
6. [Deploy Backend](#deploy-backend)
7. [Deploy Frontend](#deploy-frontend)
8. [Configure Nginx](#configure-nginx)
9. [Setup SSL (Optional)](#setup-ssl-optional)
10. [Configure Firewall](#configure-firewall)
11. [Testing & Verification](#testing--verification)
12. [Maintenance & Updates](#maintenance--updates)

---

## Prerequisites

### What You Need

#### On Windows (Your Development Machine)
- ✅ Build files ready in `d:\edm\frontend\dist\`
- ✅ Backend files in `d:\edm\backend\`
- ✅ File transfer tool (WinSCP, FileZilla, or SSH)

#### On Ubuntu VMware VM
- ✅ Ubuntu 20.04 or 22.04 installed
- ✅ Static IP configured (or DHCP reservation)
- ✅ SSH access enabled
- ✅ Sudo/root access
- ✅ At least 2GB RAM
- ✅ At least 10GB free disk space

#### Network Requirements
- ✅ VM can access internet (for installing packages)
- ✅ VM accessible from Windows (same network or bridged)
- ✅ Ports 80, 443, 3001 available

---

## Ubuntu System Setup

### Step 1: Update Ubuntu System

```bash
# SSH into your Ubuntu VM
ssh your-username@your-vm-ip

# Update package list
sudo apt update

# Upgrade packages
sudo apt upgrade -y

# Install essential tools
sudo apt install -y curl wget git build-essential
```

### Step 2: Check Ubuntu Version

```bash
lsb_release -a
# Should show Ubuntu 20.04 or 22.04
```

### Step 3: Configure Firewall (UFW)

```bash
# Enable firewall
sudo ufw enable

# Allow SSH (important!)
sudo ufw allow 22/tcp

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow backend port (if needed for testing)
sudo ufw allow 3001/tcp

# Check status
sudo ufw status
```

---

## Transfer Files from Windows to Ubuntu

You have several options to transfer files:

### Option 1: Using WinSCP (Recommended - GUI)

1. **Download WinSCP**: https://winscp.net/eng/download.php
2. **Install and open WinSCP**
3. **Create new connection**:
   - File protocol: SFTP
   - Host name: Your Ubuntu VM IP (e.g., 192.168.1.100)
   - Port: 22
   - Username: Your Ubuntu username
   - Password: Your Ubuntu password
4. **Connect to server**
5. **Transfer files**:
   - Navigate to `d:\edm` on left (Windows)
   - Navigate to `/home/your-username/` on right (Ubuntu)
   - Create folder: `edm-app`
   - Drag and drop:
     - `frontend/dist/` → `/home/your-username/edm-app/frontend/dist/`
     - `backend/` → `/home/your-username/edm-app/backend/`

### Option 2: Using SCP Command (Command Line)

**On Windows PowerShell** (from `d:\edm`):

```powershell
# Transfer backend
scp -r backend your-username@your-vm-ip:/home/your-username/edm-app/

# Transfer frontend build
scp -r frontend/dist your-username@your-vm-ip:/home/your-username/edm-app/frontend/
```

### Option 3: Using Git (If you have Git repo)

**On Ubuntu**:
```bash
cd /home/your-username
git clone https://github.com/your-username/your-repo.git edm-app
cd edm-app
```

### Option 4: Using Shared Folder (VMware)

1. Enable shared folders in VMware
2. Share `d:\edm` from Windows
3. Mount in Ubuntu:
```bash
sudo mkdir /mnt/shared
sudo mount -t vmhgfs .host:/edm /mnt/shared
cp -r /mnt/shared/* /home/your-username/edm-app/
```

---

## Install Required Software

### Step 4: Install Node.js 18.x

```bash
# Add NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -

# Install Node.js
sudo apt install -y nodejs

# Verify installation
node --version  # Should show v18.x.x
npm --version   # Should show 9.x.x or higher
```

### Step 5: Install PM2 (Process Manager)

```bash
# Install PM2 globally
sudo npm install -g pm2

# Verify installation
pm2 --version
```

### Step 6: Install Nginx (Web Server)

```bash
# Install Nginx
sudo apt install -y nginx

# Start Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Check status
sudo systemctl status nginx
```

---

## Setup MongoDB

### Option A: Install MongoDB Locally (Recommended for VMware)

```bash
# Import MongoDB public GPG key
curl -fsSL https://www.mongodb.org/static/pgp/server-6.0.asc | \
   sudo gpg -o /usr/share/keyrings/mongodb-server-6.0.gpg --dearmor

# Add MongoDB repository (Ubuntu 22.04)
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-6.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | \
   sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# For Ubuntu 20.04, use:
# echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-6.0.gpg ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | \
#    sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Update package database
sudo apt update

# Install MongoDB
sudo apt install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Verify MongoDB is running
sudo systemctl status mongod

# Test MongoDB connection
mongosh
# Type: exit to quit
```

### Option B: Use MongoDB Atlas (Cloud)

If you prefer cloud database:
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Get connection string
4. Use in backend `.env` file

---

## Deploy Backend

### Step 7: Setup Backend Application

```bash
# Navigate to backend directory
cd /home/your-username/edm-app/backend

# Install dependencies
npm install --production

# Create uploads and exports directories
mkdir -p uploads exports

# Set correct permissions
chmod 755 uploads exports
```

### Step 8: Configure Backend Environment

```bash
# Create .env file
nano .env
```

**Add the following** (press `Ctrl+O` to save, `Ctrl+X` to exit):

```env
# Server Configuration
PORT=3001
HOST=0.0.0.0
NODE_ENV=production

# Database (Local MongoDB)
MONGODB_URI=mongodb://localhost:27017/file

# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/file

# Frontend URL (replace with your VM IP or domain)
FRONTEND_URL=http://192.168.1.100

# File Upload Settings
MAX_FILE_SIZE=52428800
UPLOAD_DIR=./uploads
EXPORT_DIR=./exports
```

**Important**: Replace `192.168.1.100` with your actual Ubuntu VM IP address

### Step 9: Test Backend

```bash
# Test run backend
npm start

# If it starts successfully, press Ctrl+C to stop
```

### Step 10: Start Backend with PM2

```bash
# Start backend with PM2
pm2 start start.js --name edm-backend

# Save PM2 configuration
pm2 save

# Configure PM2 to start on system boot
pm2 startup
# Copy and run the command it shows

# Check status
pm2 status
pm2 logs edm-backend
```

### Useful PM2 Commands

```bash
# View logs
pm2 logs edm-backend

# Monitor
pm2 monit

# Restart
pm2 restart edm-backend

# Stop
pm2 stop edm-backend

# Delete
pm2 delete edm-backend

# List all processes
pm2 list
```

---

## Deploy Frontend

### Step 11: Setup Frontend Files

```bash
# Create web directory
sudo mkdir -p /var/www/edm-app

# Copy frontend build to web directory
sudo cp -r /home/your-username/edm-app/frontend/dist/* /var/www/edm-app/

# Set correct permissions
sudo chown -R www-data:www-data /var/www/edm-app
sudo chmod -R 755 /var/www/edm-app

# Verify files copied
ls -la /var/www/edm-app
```

You should see:
- `index.html`
- `assets/` folder
- Images and other files

---

## Configure Nginx

### Step 12: Create Nginx Configuration

```bash
# Create Nginx site configuration
sudo nano /etc/nginx/sites-available/edm-app
```

**Add the following configuration**:

```nginx
server {
    listen 80;
    server_name your-vm-ip;  # Replace with your VM IP or domain
    
    # Frontend - Serve static files
    root /var/www/edm-app;
    index index.html;

    # Frontend routes (SPA support)
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Backend API proxy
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

    # File upload size limit
    client_max_body_size 50M;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/javascript application/json;
}
```

**Replace `your-vm-ip`** with your actual Ubuntu VM IP (e.g., `192.168.1.100`)

### Step 13: Enable Nginx Site

```bash
# Create symbolic link to enable site
sudo ln -s /etc/nginx/sites-available/edm-app /etc/nginx/sites-enabled/

# Remove default site (optional)
sudo rm /etc/nginx/sites-enabled/default

# Test Nginx configuration
sudo nginx -t

# If test passes, reload Nginx
sudo systemctl reload nginx
sudo systemctl restart nginx

# Check Nginx status
sudo systemctl status nginx
```

---

## Setup SSL (Optional but Recommended)

### Option 1: Using Let's Encrypt (If you have a domain)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get SSL certificate (replace with your domain)
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Test auto-renewal
sudo certbot renew --dry-run
```

### Option 2: Using Self-Signed Certificate (For local/testing)

```bash
# Create self-signed certificate
sudo mkdir -p /etc/nginx/ssl
sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout /etc/nginx/ssl/edm-app.key \
    -out /etc/nginx/ssl/edm-app.crt

# Update Nginx config to use SSL
sudo nano /etc/nginx/sites-available/edm-app
```

Add HTTPS server block:
```nginx
server {
    listen 443 ssl http2;
    server_name your-vm-ip;

    ssl_certificate /etc/nginx/ssl/edm-app.crt;
    ssl_certificate_key /etc/nginx/ssl/edm-app.key;

    root /var/www/edm-app;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3001;
        # ... (same proxy settings)
    }

    client_max_body_size 50M;
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name your-vm-ip;
    return 301 https://$server_name$request_uri;
}
```

```bash
# Reload Nginx
sudo nginx -t
sudo systemctl reload nginx
```

---

## Configure Firewall

### Step 14: Final Firewall Configuration

```bash
# Check current firewall status
sudo ufw status

# Ensure these ports are open
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS

# Optional: Close backend port from external access (security)
sudo ufw deny 3001/tcp

# Check status again
sudo ufw status numbered
```

---

## Testing & Verification

### Step 15: Test Your Deployment

#### 1. Check Backend is Running

```bash
# Check PM2 status
pm2 status

# Check backend logs
pm2 logs edm-backend --lines 50

# Test backend API directly
curl http://localhost:3001/api/health

# Or from Windows browser:
# http://your-vm-ip:3001/api/health
```

#### 2. Check Nginx is Serving Frontend

```bash
# Check Nginx status
sudo systemctl status nginx

# Check Nginx error logs
sudo tail -f /var/nginx/error.log
```

From **Windows browser**, visit:
```
http://your-vm-ip
```

You should see your EDM app!

#### 3. Test Complete Flow

1. **Open application**: `http://your-vm-ip`
2. **Generate Link**: Upload a test file
3. **Check link generation**: Should create a link
4. **Test download**: Use the link to download
5. **Check admin panel**: Verify leads are saved
6. **Check backend logs**: `pm2 logs edm-backend`

#### 4. Check MongoDB

```bash
# Connect to MongoDB
mongosh

# Switch to file database
use file

# Check collections
show collections

# View files
db.files.find()

# View leads
db.leads.find()

# Exit
exit
```

---

## Get Your VM IP Address

```bash
# Get IP address
ip addr show

# Or simpler
hostname -I

# Or
ifconfig
```

Look for your VM's IP (usually starts with 192.168.x.x or 10.x.x.x)

---

## Access Your Application

### From Windows Machine

Open browser and go to:
- **HTTP**: `http://your-vm-ip` (e.g., `http://192.168.1.100`)
- **HTTPS**: `https://your-vm-ip` (if SSL configured)

### From Ubuntu VM (Testing)

```bash
# Test with curl
curl http://localhost
curl http://localhost/api/health
```

---

## Maintenance & Updates

### Update Application Code

**When you make changes on Windows:**

1. **Rebuild Frontend**:
```powershell
# On Windows
cd d:\edm\frontend
npm run build
```

2. **Transfer new files to Ubuntu**:
```powershell
# Using SCP
scp -r frontend/dist/* your-username@your-vm-ip:/home/your-username/edm-app/frontend/dist/
```

3. **Update on Ubuntu**:
```bash
# On Ubuntu
sudo cp -r /home/your-username/edm-app/frontend/dist/* /var/www/edm-app/
sudo systemctl reload nginx
```

### Update Backend

1. **Transfer backend files**:
```powershell
# On Windows
scp -r backend/* your-username@your-vm-ip:/home/your-username/edm-app/backend/
```

2. **Restart backend on Ubuntu**:
```bash
# On Ubuntu
cd /home/your-username/edm-app/backend
npm install  # If dependencies changed
pm2 restart edm-backend
```

### View Logs

```bash
# Backend logs
pm2 logs edm-backend

# Nginx access logs
sudo tail -f /var/log/nginx/access.log

# Nginx error logs
sudo tail -f /var/log/nginx/error.log

# System logs
sudo journalctl -u nginx -f
sudo journalctl -u mongod -f
```

### Backup Database

```bash
# Backup MongoDB
mongodump --out /home/your-username/backups/db-$(date +%Y%m%d)

# Backup uploaded files
tar -czf /home/your-username/backups/uploads-$(date +%Y%m%d).tar.gz \
    /home/your-username/edm-app/backend/uploads
```

---

## Troubleshooting

### Issue 1: Can't Access from Windows

**Check**:
```bash
# Ping from Windows to Ubuntu
ping your-vm-ip

# Check if Nginx is listening
sudo netstat -tlnp | grep :80

# Check firewall
sudo ufw status
```

**Solution**:
- Ensure VM network is in Bridged mode or NAT with port forwarding
- Check Ubuntu firewall allows port 80
- Verify Nginx is running: `sudo systemctl status nginx`

### Issue 2: Backend Not Starting

**Check**:
```bash
# View PM2 logs
pm2 logs edm-backend

# Try running manually
cd /home/your-username/edm-app/backend
npm start
```

**Common fixes**:
- Check MongoDB is running: `sudo systemctl status mongod`
- Verify `.env` file exists and is correct
- Check port 3001 is not in use: `sudo netstat -tlnp | grep :3001`

### Issue 3: Frontend Shows but API Fails

**Check**:
```bash
# Test API directly
curl http://localhost:3001/api/health

# Check Nginx proxy
sudo nginx -t
sudo tail -f /var/log/nginx/error.log
```

**Solution**:
- Verify backend is running: `pm2 status`
- Check Nginx proxy configuration
- Verify CORS settings in backend `.env`

### Issue 4: File Upload Fails

**Check permissions**:
```bash
ls -la /home/your-username/edm-app/backend/uploads
```

**Fix**:
```bash
cd /home/your-username/edm-app/backend
mkdir -p uploads exports
chmod -R 755 uploads exports
```

### Issue 5: MongoDB Connection Failed

**Check**:
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Try connecting
mongosh

# Check MongoDB logs
sudo tail -f /var/log/mongodb/mongod.log
```

**Fix**:
```bash
# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

---

## Quick Reference Commands

### System Management
```bash
# Restart all services
pm2 restart all
sudo systemctl restart nginx
sudo systemctl restart mongod

# Check all services
pm2 status
sudo systemctl status nginx
sudo systemctl status mongod

# View all logs
pm2 logs
sudo tail -f /var/log/nginx/error.log
```

### File Locations
```
Frontend: /var/www/edm-app/
Backend: /home/your-username/edm-app/backend/
Nginx Config: /etc/nginx/sites-available/edm-app
Logs: /var/log/nginx/
MongoDB Data: /var/lib/mongodb/
```

---

## Security Checklist

- [ ] Firewall configured (UFW enabled)
- [ ] SSH key authentication (optional but recommended)
- [ ] Strong passwords set
- [ ] MongoDB authentication enabled (for production)
- [ ] Regular backups scheduled
- [ ] SSL certificate installed
- [ ] Backend port (3001) not exposed externally
- [ ] File upload size limits set
- [ ] Regular system updates scheduled

---

## Performance Optimization

### Enable Nginx Caching

Add to Nginx config:
```nginx
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### PM2 Cluster Mode (for multiple cores)

```bash
pm2 start start.js --name edm-backend -i max
```

---

## Summary

### ✅ What You've Deployed

- ✅ **Frontend**: Nginx serving React app from `/var/www/edm-app`
- ✅ **Backend**: Node.js app running via PM2 on port 3001
- ✅ **Database**: MongoDB running locally on port 27017
- ✅ **Reverse Proxy**: Nginx proxying `/api` to backend
- ✅ **Process Manager**: PM2 keeping backend always running
- ✅ **Firewall**: UFW protecting your server

### 🌐 Access URLs

- **Application**: `http://your-vm-ip`
- **API Health**: `http://your-vm-ip/api/health`
- **Admin**: `http://your-vm-ip/admin`

---

## Next Steps

1. ✅ **Test all features** thoroughly
2. ✅ **Setup SSL** for HTTPS
3. ✅ **Configure backups** (database and files)
4. ✅ **Setup monitoring** (PM2 web dashboard or other)
5. ✅ **Document your VM IP** for team access
6. ✅ **Consider domain name** (optional)

---

**Deployment Complete!** 🎉

Your EDM Download System is now running on Ubuntu VMware!

---

**Guide Version**: 1.0  
**Last Updated**: 2025-12-08  
**Target OS**: Ubuntu 20.04/22.04 on VMware

# ✅ VMware Ubuntu Deployment Checklist

## Quick Deployment Checklist for Ubuntu on VMware

---

## 📋 Pre-Deployment (On Windows)

- [x] ✅ **Build files ready**
  - `d:\edm\frontend\dist\` folder exists
  - `d:\edm\backend\` folder ready

- [ ] **Get Ubuntu VM IP Address**
  - Note: _____________ (e.g., 192.168.1.100)

- [ ] **Choose file transfer method**
  - [ ] WinSCP (Recommended, GUI)
  - [ ] SCP command
  - [ ] Git clone
  - [ ] VMware shared folder

---

## 🖥️ Ubuntu Setup (Steps 1-3)

- [ ] **Update Ubuntu**
  ```bash
  sudo apt update && sudo apt upgrade -y
  ```

- [ ] **Install essential tools**
  ```bash
  sudo apt install -y curl wget git build-essential
  ```

- [ ] **Configure firewall**
  ```bash
  sudo ufw enable
  sudo ufw allow 22/tcp
  sudo ufw allow 80/tcp
  sudo ufw allow 443/tcp
  ```

---

## 📁 Transfer Files (Steps 4-6)

- [ ] **Transfer backend files**
  - From: `d:\edm\backend\`
  - To: `/home/your-username/edm-app/backend/`

- [ ] **Transfer frontend build**
  - From: `d:\edm\frontend\dist\`
  - To: `/home/your-username/edm-app/frontend/dist/`

- [ ] **Verify files transferred**
  ```bash
  ls -la /home/your-username/edm-app/
  ```

---

## 🛠️ Install Software (Steps 7-9)

- [ ] **Install Node.js 18.x**
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
  sudo apt install -y nodejs
  node --version  # Should show v18.x
  ```

- [ ] **Install PM2**
  ```bash
  sudo npm install -g pm2
  ```

- [ ] **Install Nginx**
  ```bash
  sudo apt install -y nginx
  sudo systemctl start nginx
  sudo systemctl enable nginx
  ```

- [ ] **Install MongoDB**
  ```bash
  # Follow MongoDB installation steps in main guide
  sudo systemctl start mongod
  sudo systemctl enable mongod
  ```

---

## 🔧 Backend Setup (Steps 10-12)

- [ ] **Install backend dependencies**
  ```bash
  cd /home/your-username/edm-app/backend
  npm install --production
  ```

- [ ] **Create directories**
  ```bash
  mkdir -p uploads exports
  chmod 755 uploads exports
  ```

- [ ] **Create .env file**
  ```bash
  nano .env
  ```
  
  **Add**:
  ```env
  PORT=3001
  MONGODB_URI=mongodb://localhost:27017/file
  FRONTEND_URL=http://YOUR_VM_IP
  NODE_ENV=production
  ```

- [ ] **Test backend**
  ```bash
  npm start
  # Press Ctrl+C if it works
  ```

- [ ] **Start with PM2**
  ```bash
  pm2 start start.js --name edm-backend
  pm2 save
  pm2 startup  # Run the command it shows
  ```

---

## 🌐 Frontend Setup (Step 13)

- [ ] **Copy frontend to web directory**
  ```bash
  sudo mkdir -p /var/www/edm-app
  sudo cp -r /home/your-username/edm-app/frontend/dist/* /var/www/edm-app/
  sudo chown -R www-data:www-data /var/www/edm-app
  ```

- [ ] **Verify files**
  ```bash
  ls -la /var/www/edm-app
  # Should see index.html and assets/
  ```

---

## ⚙️ Nginx Configuration (Steps 14-15)

- [ ] **Create Nginx config**
  ```bash
  sudo nano /etc/nginx/sites-available/edm-app
  ```

- [ ] **Paste configuration** (from main guide)
  - Replace `your-vm-ip` with actual IP

- [ ] **Enable site**
  ```bash
  sudo ln -s /etc/nginx/sites-available/edm-app /etc/nginx/sites-enabled/
  sudo rm /etc/nginx/sites-enabled/default  # Optional
  ```

- [ ] **Test and reload**
  ```bash
  sudo nginx -t
  sudo systemctl reload nginx
  ```

---

## ✅ Testing (Step 16)

- [ ] **Check backend status**
  ```bash
  pm2 status
  pm2 logs edm-backend
  ```

- [ ] **Check Nginx status**
  ```bash
  sudo systemctl status nginx
  ```

- [ ] **Test from Ubuntu terminal**
  ```bash
  curl http://localhost
  curl http://localhost/api/health
  ```

- [ ] **Test from Windows browser**
  - Open: `http://YOUR_VM_IP`
  - Should see your EDM app! 🎉

- [ ] **Test complete flow**
  - Upload file
  - Generate link
  - Download file
  - Check admin panel
  - Verify leads saved

---

## 🔒 Security (Optional but Recommended)

- [ ] **Setup SSL certificate**
  - Self-signed OR Let's Encrypt

- [ ] **Close backend port externally**
  ```bash
  sudo ufw deny 3001/tcp
  ```

- [ ] **Enable MongoDB authentication** (production)

---

## 📊 Final Verification

- [ ] ✅ Application loads: `http://YOUR_VM_IP`
- [ ] ✅ File upload works
- [ ] ✅ Link generation works
- [ ] ✅ Download flow works
- [ ] ✅ Admin panel accessible
- [ ] ✅ Leads saved to database
- [ ] ✅ No console errors
- [ ] ✅ Backend running via PM2
- [ ] ✅ Nginx serving frontend
- [ ] ✅ MongoDB running

---

## 📝 Important Information to Note

**Your VM IP**: ___________________________

**Access URLs**:
- Application: `http://YOUR_VM_IP`
- Admin Panel: `http://YOUR_VM_IP/admin`
- API Health: `http://YOUR_VM_IP/api/health`

**SSH Access**: `ssh your-username@YOUR_VM_IP`

**File Locations**:
- Frontend: `/var/www/edm-app/`
- Backend: `/home/your-username/edm-app/backend/`
- Nginx Config: `/etc/nginx/sites-available/edm-app`

---

## 🚀 Quick Commands Reference

**View Status**:
```bash
pm2 status                          # Backend status
sudo systemctl status nginx         # Nginx status
sudo systemctl status mongod        # MongoDB status
```

**View Logs**:
```bash
pm2 logs edm-backend               # Backend logs
sudo tail -f /var/log/nginx/error.log   # Nginx errors
```

**Restart Services**:
```bash
pm2 restart edm-backend            # Restart backend
sudo systemctl reload nginx         # Reload Nginx
sudo systemctl restart mongod       # Restart MongoDB
```

---

## 📚 Full Documentation Available

- **VMWARE_UBUNTU_DEPLOYMENT.md** - Complete guide (this checklist is based on it)
- **BUILD_VERIFICATION.md** - Build verification report
- **DEPLOYMENT_GUIDE.md** - General deployment guide
- **TROUBLESHOOTING.md** - Common issues and fixes

---

## ✅ Deployment Complete!

Once all items are checked, your EDM Download System is live on Ubuntu VMware! 🎉

**Need Help?**
- See VMWARE_UBUNTU_DEPLOYMENT.md for detailed instructions
- Check TROUBLESHOOTING.md for common issues

---

**Date**: _____________  
**Deployed By**: _____________  
**VM IP**: _____________

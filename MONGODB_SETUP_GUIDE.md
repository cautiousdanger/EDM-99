# 🗄️ MongoDB Setup Guide for Ubuntu VMware

## Understanding MongoDB in Your Ubuntu VMware Environment

### Architecture Overview

```
┌─────────────────────────────────────────────────┐
│          Ubuntu VMware Virtual Machine          │
│                                                 │
│  ┌──────────────┐      ┌─────────────────┐    │
│  │   MongoDB    │◄─────┤  Node.js Backend │    │
│  │  (localhost) │      │   (Port 3001)    │    │
│  │  Port: 27017 │      └──────▲──────────┘    │
│  └──────────────┘             │                │
│         │                     │                │
│         │ Stores Data         │                │
│         ▼                     │                │
│  /var/lib/mongodb/            │                │
│  (Database files)       ┌─────┴────────┐       │
│                         │    Nginx     │       │
│                         │   (Port 80)  │       │
│                         └─────▲────────┘       │
└───────────────────────────────┼────────────────┘
                                │
                         ┌──────┴──────┐
                         │   Browser   │
                         │  (Windows)  │
                         └─────────────┘
```

---

## Key Concepts

### 1. **Where is MongoDB Installed?**
- MongoDB is installed **inside the Ubuntu VM**, NOT on your Windows machine
- It runs as a system service on Ubuntu
- It listens on `localhost:27017` (only accessible within the VM by default)

### 2. **How Does Your Backend Connect?**
Your backend (`server.js`) uses this connection:
```javascript
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/file';
```

This means:
- `localhost` - MongoDB is on the same machine (Ubuntu VM)
- `27017` - Default MongoDB port
- `file` - Database name

### 3. **Where is Data Stored?**
All your data is stored **inside the Ubuntu VM** at:
```
/var/lib/mongodb/
```

This includes:
- File metadata
- Lead information
- Download records

---

## Installation Steps for Ubuntu

### Step 1: Add MongoDB Repository

For **Ubuntu 22.04**:
```bash
# Import MongoDB GPG key
curl -fsSL https://www.mongodb.org/static/pgp/server-6.0.asc | \
   sudo gpg -o /usr/share/keyrings/mongodb-server-6.0.gpg --dearmor

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-6.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | \
   sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
```

For **Ubuntu 20.04**:
```bash
# Import MongoDB GPG key
curl -fsSL https://www.mongodb.org/static/pgp/server-6.0.asc | \
   sudo gpg -o /usr/share/keyrings/mongodb-server-6.0.gpg --dearmor

# Add MongoDB repository (focal = Ubuntu 20.04)
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-6.0.gpg ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | \
   sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
```

### Step 2: Install MongoDB

```bash
# Update package database
sudo apt update

# Install MongoDB
sudo apt install -y mongodb-org

# Verify installation
mongod --version
```

### Step 3: Start MongoDB Service

```bash
# Start MongoDB
sudo systemctl start mongod

# Enable MongoDB to start on boot
sudo systemctl enable mongod

# Check status
sudo systemctl status mongod
```

You should see:
```
● mongod.service - MongoDB Database Server
     Loaded: loaded (/lib/systemd/system/mongod.service; enabled)
     Active: active (running)
```

### Step 4: Verify MongoDB is Running

```bash
# Method 1: Check service
sudo systemctl status mongod

# Method 2: Check port
sudo netstat -tlnp | grep :27017

# Method 3: Connect to MongoDB shell
mongosh

# Once inside MongoDB shell:
show dbs
exit
```

---

## Configure Your Backend to Use MongoDB

### Option 1: Local MongoDB (Recommended for VMware)

**In your backend `.env` file:**
```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/file
```

This connects to:
- Local MongoDB on the same Ubuntu machine
- Database named "file"
- No authentication required (default local setup)

### Option 2: MongoDB with Authentication (More Secure)

**Step 1: Create MongoDB User**
```bash
# Connect to MongoDB
mongosh

# Create admin user
use admin
db.createUser({
  user: "admin",
  pwd: "your-strong-password",
  roles: [ { role: "userAdminAnyDatabase", role: "readWriteAnyDatabase" } ]
})

# Create database user
use file
db.createUser({
  user: "edmuser",
  pwd: "your-password",
  roles: [ { role: "readWrite", db: "file" } ]
})

exit
```

**Step 2: Enable Authentication**
```bash
# Edit MongoDB config
sudo nano /etc/mongod.conf
```

Add/modify:
```yaml
security:
  authorization: enabled
```

**Step 3: Restart MongoDB**
```bash
sudo systemctl restart mongod
```

**Step 4: Update Backend .env**
```env
MONGODB_URI=mongodb://edmuser:your-password@localhost:27017/file
```

### Option 3: MongoDB Atlas (Cloud)

If you prefer cloud database:

1. Go to https://cloud.mongodb.com
2. Create free account
3. Create cluster
4. Get connection string
5. Update `.env`:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/file?retryWrites=true&w=majority
```

---

## Verify Backend Connection

### Test 1: Start Backend and Check Logs

```bash
cd /home/your-username/edm-app/backend
npm start
```

You should see:
```
✅ Connected to MongoDB successfully
   Database: file
   Host: localhost
```

### Test 2: Check Database in MongoDB

```bash
# Connect to MongoDB
mongosh

# Switch to your database
use file

# List all collections
show collections

# Check if files collection exists
db.files.find()

# Check if leads collection exists
db.leads.find()

# Exit
exit
```

---

## Common MongoDB Commands

### Service Management

```bash
# Start MongoDB
sudo systemctl start mongod

# Stop MongoDB
sudo systemctl stop mongod

# Restart MongoDB
sudo systemctl restart mongod

# Check status
sudo systemctl status mongod

# Enable auto-start on boot
sudo systemctl enable mongod

# Disable auto-start
sudo systemctl disable mongod
```

### Database Operations

```bash
# Connect to MongoDB shell
mongosh

# Show all databases
show dbs

# Use specific database
use file

# Show collections in current database
show collections

# View all documents in a collection
db.files.find()
db.leads.find()

# Count documents
db.files.count()
db.leads.count()

# Find specific document
db.files.findOne({ _id: ObjectId("...") })

# Delete a document
db.files.deleteOne({ _id: ObjectId("...") })

# Drop a collection
db.files.drop()

# Drop entire database
db.dropDatabase()

# Exit shell
exit
```

---

## Data Backup and Restore

### Backup MongoDB Database

```bash
# Backup specific database
mongodump --db file --out /home/your-username/backups/mongodb-$(date +%Y%m%d)

# Backup all databases
mongodump --out /home/your-username/backups/mongodb-full-$(date +%Y%m%d)

# Compress backup
tar -czf /home/your-username/backups/mongodb-$(date +%Y%m%d).tar.gz \
    /home/your-username/backups/mongodb-$(date +%Y%m%d)
```

### Restore MongoDB Database

```bash
# Restore specific database
mongorestore --db file /path/to/backup/file

# Restore all databases
mongorestore /path/to/backup/
```

---

## Troubleshooting

### Issue 1: Backend Can't Connect to MongoDB

**Error in logs:**
```
❌ MongoDB connection error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solution:**
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# If not running, start it
sudo systemctl start mongod

# Check logs
sudo tail -f /var/log/mongodb/mongod.log
```

### Issue 2: MongoDB Won't Start

**Check logs:**
```bash
# View MongoDB logs
sudo tail -100 /var/log/mongodb/mongod.log

# Check for permission issues
sudo chown -R mongodb:mongodb /var/lib/mongodb
sudo chown mongodb:mongodb /tmp/mongodb-27017.sock
```

**Common fixes:**
```bash
# Fix 1: Remove lock file
sudo rm /var/lib/mongodb/mongod.lock
sudo systemctl start mongod

# Fix 2: Repair database
sudo -u mongodb mongod --repair --dbpath /var/lib/mongodb/

# Fix 3: Check disk space
df -h
```

### Issue 3: Authentication Failed

**Error:**
```
MongoServerError: Authentication failed
```

**Solution:**
```bash
# Check if authentication is enabled
cat /etc/mongod.conf | grep authorization

# Verify username/password in .env
cat /home/your-username/edm-app/backend/.env | grep MONGODB

# Test connection manually
mongosh "mongodb://edmuser:your-password@localhost:27017/file"
```

### Issue 4: Port Already in Use

**Error:**
```
addr already in use
```

**Solution:**
```bash
# Check what's using port 27017
sudo netstat -tlnp | grep :27017

# Kill process if needed
sudo kill -9 <PID>

# Or change MongoDB port in /etc/mongod.conf
```

---

## MongoDB Configuration File

Location: `/etc/mongod.conf`

**View current config:**
```bash
cat /etc/mongod.conf
```

**Important settings:**

```yaml
# Storage
storage:
  dbPath: /var/lib/mongodb
  journal:
    enabled: true

# Network
net:
  port: 27017
  bindIp: 127.0.0.1  # localhost only

# Security (uncomment to enable)
# security:
#   authorization: enabled

# Logging
systemLog:
  destination: file
  logAppend: true
  path: /var/log/mongodb/mongod.log
```

**After changing config, restart:**
```bash
sudo systemctl restart mongod
```

---

## Performance Monitoring

### Check MongoDB Stats

```bash
# Connect to MongoDB
mongosh

# Database stats
use file
db.stats()

# Server status
db.serverStatus()

# Current operations
db.currentOp()

# Exit
exit
```

### Monitor MongoDB in Real-time

```bash
# Method 1: Watch logs
sudo tail -f /var/log/mongodb/mongod.log

# Method 2: Use mongostat (if installed)
mongostat

# Method 3: Check system resources
top
htop  # if installed
```

---

## Security Best Practices

### 1. Enable Authentication (Production)
```bash
# As shown in "Option 2" above
# Create users with specific roles
# Enable authorization in config
```

### 2. Bind to Localhost Only
```yaml
# In /etc/mongod.conf
net:
  bindIp: 127.0.0.1
```

This prevents external access - only your backend can connect.

### 3. Use Firewall
```bash
# Block port 27017 from external access
sudo ufw deny 27017/tcp
```

### 4. Regular Backups
```bash
# Create backup script
nano /home/your-username/backup-mongodb.sh
```

Add:
```bash
#!/bin/bash
BACKUP_DIR="/home/your-username/backups"
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --db file --out "$BACKUP_DIR/mongodb-$DATE"
# Keep only last 7 days
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} \;
```

Make executable and schedule:
```bash
chmod +x /home/your-username/backup-mongodb.sh
# Add to crontab for daily 2 AM backup
crontab -e
# Add line:
0 2 * * * /home/your-username/backup-mongodb.sh
```

---

## Quick Reference

### Essential Commands

```bash
# Start/Stop/Status
sudo systemctl start mongod
sudo systemctl stop mongod
sudo systemctl status mongod

# Connect
mongosh

# View databases
show dbs

# Use database
use file

# View collections
show collections

# View data
db.files.find().pretty()
db.leads.find().pretty()

# Exit
exit
```

### Connection Strings

```bash
# Local (no auth)
mongodb://localhost:27017/file

# Local (with auth)
mongodb://username:password@localhost:27017/file

# Cloud (Atlas)
mongodb+srv://username:password@cluster.mongodb.net/file
```

---

## Summary

**What you need to know:**

1. ✅ MongoDB is installed **inside your Ubuntu VM**
2. ✅ It stores data **locally on the Ubuntu VM** in `/var/lib/mongodb`
3. ✅ Your backend connects to it using `localhost:27017`
4. ✅ Start MongoDB: `sudo systemctl start mongod`
5. ✅ Check status: `sudo systemctl status mongod`
6. ✅ Connect to shell: `mongosh`
7. ✅ Your data is safe in the VM - backup regularly!

**The flow:**
```
Browser (Windows) → Nginx → Backend → MongoDB (all inside Ubuntu VM)
                                          ↓
                                    /var/lib/mongodb (data storage)
```

---

## Need Help?

Common issues and solutions are in the Troubleshooting section above.

For more information:
- MongoDB Docs: https://docs.mongodb.com
- Ubuntu MongoDB: https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-ubuntu/

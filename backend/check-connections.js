import mongoose from 'mongoose';
import dotenv from 'dotenv';
import https from 'https';
import http from 'http';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/file';
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

console.log('\n🔍 Checking Connections...\n');

// Check MongoDB Connection
async function checkMongoDB() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB: Connected');
    console.log(`   Database: ${mongoose.connection.name}`);
    await mongoose.disconnect();
    return true;
  } catch (error) {
    console.log('❌ MongoDB: Connection failed');
    console.log(`   Error: ${error.message}`);
    console.log('   Make sure MongoDB is running: mongod');
    return false;
  }
}

// Check Backend Server
async function checkBackend() {
  return new Promise((resolve) => {
    const url = new URL(`${BACKEND_URL}/api/health`);
    const client = url.protocol === 'https:' ? https : http;
    
    const req = client.get(url, { timeout: 3000 }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.status === 'ok') {
            console.log('✅ Backend: Running');
            console.log(`   URL: ${BACKEND_URL}`);
            resolve(true);
          } else {
            resolve(false);
          }
        } catch (e) {
          resolve(false);
        }
      });
    });

    req.on('error', () => {
      console.log('❌ Backend: Not responding');
      console.log(`   URL: ${BACKEND_URL}`);
      console.log('   Make sure backend is running: npm run dev');
      resolve(false);
    });

    req.on('timeout', () => {
      req.destroy();
      console.log('❌ Backend: Timeout');
      resolve(false);
    });
  });
}

// Check Frontend Server
async function checkFrontend() {
  return new Promise((resolve) => {
    const url = new URL(FRONTEND_URL);
    const client = url.protocol === 'https:' ? https : http;
    
    const req = client.get(url, { timeout: 3000 }, (res) => {
      console.log('✅ Frontend: Running');
      console.log(`   URL: ${FRONTEND_URL}`);
      resolve(true);
    });

    req.on('error', () => {
      console.log('❌ Frontend: Not responding');
      console.log(`   URL: ${FRONTEND_URL}`);
      console.log('   Make sure frontend is running: npm run dev');
      resolve(false);
    });

    req.on('timeout', () => {
      req.destroy();
      console.log('❌ Frontend: Timeout');
      resolve(false);
    });
  });
}

// Run all checks
async function runChecks() {
  const mongo = await checkMongoDB();
  const backend = await checkBackend();
  const frontend = await checkFrontend();

  console.log('\n📊 Summary:');
  console.log(`   MongoDB: ${mongo ? '✅' : '❌'}`);
  console.log(`   Backend:  ${backend ? '✅' : '❌'}`);
  console.log(`   Frontend: ${frontend ? '✅' : '❌'}`);

  if (mongo && backend && frontend) {
    console.log('\n🎉 All systems connected and ready!');
    process.exit(0);
  } else {
    console.log('\n⚠️  Some connections failed. Please fix the issues above.');
    process.exit(1);
  }
}

runChecks();


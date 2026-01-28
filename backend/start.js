// import dotenv from 'dotenv';
// import app from './server.js';

// dotenv.config();

// const PORT = process.env.PORT || 3001;

// // Get network IP from environment or use localhost
// const HOST = process.env.HOST || '0.0.0.0'; // 0.0.0.0 allows access from network
// const FRONTEND_URL = process.env.FRONTEND_URL || 'http://192.168.0.107:3000';

// // Start server
// app.listen(PORT, HOST, () => {
//   console.log('\n🚀 Server Starting...');
//   console.log(`✅ Backend server running on http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
//   console.log(`✅ Network access: http://192.168.0.107:${PORT}`);
//   console.log(`✅ API endpoints available at http://192.168.0.107:${PORT}/api`);
//   console.log(`\n📋 Available endpoints:`);
//   console.log(`   - POST /api/upload - Upload a file`);
//   console.log(`   - GET  /api/download/:fileId - Download a file`);
//   console.log(`   - POST /api/leads - Submit lead form`);
//   console.log(`   - GET  /api/leads - Get all leads`);
//   console.log(`   - GET  /api/leads/export - Export leads to Excel`);
//   console.log(`\n🔗 Network Access:`);
//   console.log(`   Frontend: ${FRONTEND_URL}`);
//   console.log(`   Backend:  http://192.168.0.107:${PORT}`);
//   console.log(`\n📌 Make sure:`);
//   console.log(`   1. MongoDB is running`);
//   console.log(`   2. Frontend is accessible on network`);
//   console.log(`   3. Firewall allows ports ${PORT} and 3000\n`);
// });

import dotenv from "dotenv";
import app from "./server.js";
import os from "os";

dotenv.config();

const PORT = process.env.PORT || 5000;

// Function to get current local WiFi IP automatically
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (let iface in interfaces) {
    for (let alias of interfaces[iface]) {
      if (
        alias.family === "IPv4" &&
        !alias.internal &&
        (alias.address.startsWith("192.168.") ||
          alias.address.startsWith("10.") ||
          alias.address.startsWith("172."))
      ) {
        return alias.address;
      }
    }
  }
  return "localhost";
}

const localIP = getLocalIP();

// Start server on 0.0.0.0 to allow LAN access
app.listen(PORT, "0.0.0.0", () => {
  console.log("\n🚀 Server Starting...");
  console.log(`----------------------------------------------`);
  console.log(`✔ Localhost:       http://localhost:${PORT}`);
  console.log(`✔ LAN Access:      http://${localIP}:${PORT}`);
  console.log(`✔ API Root:        http://${localIP}:${PORT}/api`);
  console.log(`----------------------------------------------`);
  console.log(`📌 Frontend expected at: http://${localIP}:3000`);
  console.log(`📌 Ensure firewall allows port ${PORT}`);
  console.log(`📌 Ensure all devices are on same WiFi\n`);
});

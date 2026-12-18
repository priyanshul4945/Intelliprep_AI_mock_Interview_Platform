const dns = require('node:dns');
const path = require('node:path');
const dotenv = require('dotenv');

// Explicitly load server/.env
dotenv.config({
    path: path.join(__dirname, '.env')
});

// DNS configuration
dns.setServers(['8.8.8.8', '8.8.4.4']);

console.log('Custom DNS servers:', dns.getServers());

console.log('Environment check:', {
    MongoDB: !!process.env.MONGODB_URI,
    JWT: !!process.env.JWT_SECRET &&
         process.env.JWT_SECRET.length >= 32,
    AI: !!process.env.AI_API_KEY
});

// Start backend
import('./src/index.js').catch((error) => {
    console.error('Server startup failed:', error);
    process.exit(1);
});
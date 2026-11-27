const mongoose = require('mongoose');
const dns = require('dns');

// Fallback to Google / Cloudflare DNS if local ISP/router fails SRV lookup
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Ignore if not allowed
}

const LOCAL_FALLBACK_URI = 'mongodb://127.0.0.1:27017/docuvault';

module.exports = async () => {
  const primaryUri = process.env.MONGO_URI || process.env.MONGODB_URL;

  if (primaryUri) {
    try {
      await mongoose.connect(primaryUri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log('MongoDB connected successfully to primary database');
      return;
    } catch (err) {
      console.warn(`Primary MongoDB connection failed (${err.message}). Attempting local fallback: ${LOCAL_FALLBACK_URI}...`);
    }
  }

  // Fallback to local MongoDB
  try {
    await mongoose.connect(LOCAL_FALLBACK_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`Connected to local MongoDB instance: ${LOCAL_FALLBACK_URI}`);
  } catch (err) {
    console.error(`Local MongoDB connection also failed: ${err.message}`);
    throw err;
  }
};

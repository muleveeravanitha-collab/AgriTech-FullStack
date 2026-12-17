const mongoose = require('mongoose');

let memoryServer = null;
let usingMemoryDb = false;

/**
 * Connect to MongoDB using MONGO_URI.
 * Falls back to an in-process MongoDB instance only when explicitly enabled for dev/test.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/agritech';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    usingMemoryDb = false;
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    if (process.env.ENABLE_MEMORY_DB_FALLBACK !== 'true') {
      throw err;
    }

    console.warn(`Primary MongoDB unreachable (${err.message}). Starting local MongoMemoryServer fallback...`);
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      binary: { version: process.env.MONGOMS_VERSION || '6.0.14' },
    });
    const memUri = memoryServer.getUri();
    const conn = await mongoose.connect(memUri);
    usingMemoryDb = true;
    console.log(`MongoMemoryServer connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

function isUsingMemoryDb() {
  return usingMemoryDb;
}

module.exports = { connectDB, disconnectDB, isUsingMemoryDb };

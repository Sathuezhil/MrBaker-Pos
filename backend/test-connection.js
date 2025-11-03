require('dotenv').config();
const mongoose = require('mongoose');
const config = require('./config');

async function testConnection() {
  try {
    console.log('Testing MongoDB connection to:', config.MONGODB_URI);
    await mongoose.connect(config.MONGODB_URI);
    console.log('✅ MongoDB connection successful!');
    await mongoose.connection.close();
    console.log('Connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

testConnection();


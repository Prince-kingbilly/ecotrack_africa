const mongoose = require('mongoose');

async function testConnection() {
  try {
    console.log('Testing MongoDB connection...');
    await mongoose.connect('mongodb://localhost:27017/ecotrack_africa');
    console.log('✅ MongoDB connection test successful!');
    
    // Test a simple query
    const db = mongoose.connection.db;
    const collections = await db.listCollections();
    console.log('📁 Available collections:', collections.map(c => c.collectionName));
    
  } catch (error) {
    console.error('❌ MongoDB connection test failed:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

testConnection();

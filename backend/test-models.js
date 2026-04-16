import mongoose from 'mongoose';
import { User } from './src/models/User.js';
import { Report } from './src/models/Report.js';

async function testModels() {
  try {
    console.log('Testing MongoDB connection...');
    await mongoose.connect('mongodb://localhost:27017/ecotrack_africa');
    console.log('✅ Connected to MongoDB');

    console.log('✅ User model loaded');
    console.log('✅ Report model loaded');

    // Test a simple query
    const userCount = await User.countDocuments();
    console.log(`📊 User count: ${userCount}`);

    const reportCount = await Report.countDocuments();
    console.log(`📊 Report count: ${reportCount}`);

    console.log('✅ All models working correctly!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

testModels();

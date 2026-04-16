const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecotrack_africa';

async function initDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    
    console.log('✅ Connected to MongoDB');

    // Create indexes for better performance
    const db = mongoose.connection.db;
    
    // User indexes
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    await db.collection('users').createIndex({ status: 1 });
    await db.collection('users').createIndex({ organization_id: 1 });
    await db.collection('users').createIndex({ country: 1 });
    
    // Report indexes
    await db.collection('reports').createIndex({ user_id: 1 });
    await db.collection('reports').createIndex({ status: 1 });
    await db.collection('reports').createIndex({ type: 1 });
    await db.collection('reports').createIndex({ coordinates: '2dsphere' });
    await db.collection('reports').createIndex({ created_at: -1 });
    
    // Tree indexes
    await db.collection('trees').createIndex({ user_id: 1 });
    await db.collection('trees').createIndex({ organization_id: 1 });
    await db.collection('trees').createIndex({ status: 1 });
    await db.collection('trees').createIndex({ coordinates: '2dsphere' });
    
    // Organization indexes
    await db.collection('organizations').createIndex({ name: 1 });
    await db.collection('organizations').createIndex({ country: 1 });
    
    // Competition indexes
    await db.collection('competitions').createIndex({ status: 1 });
    await db.collection('competitionentries').createIndex({ competition_id: 1, user_id: 1 }, { unique: true });
    
    console.log('✅ Database indexes created successfully');
    
    // Insert default admin user if not exists
    const User = require('../models/User').User;
    const existingAdmin = await User.findOne({ email: 'admin@ecotrack.com' });
    
    if (!existingAdmin) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('password123', 10);
      
      await User.create({
        email: 'admin@ecotrack.com',
        password_hash: hashedPassword,
        display_name: 'Admin User',
        role: 'admin',
        country: 'Rwanda',
        status: 'active',
        points: 1000,
        level: 10
      });
      
      console.log('✅ Default admin user created');
    }
    
    console.log('✅ Database initialization completed');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

// Run initialization
initDatabase();

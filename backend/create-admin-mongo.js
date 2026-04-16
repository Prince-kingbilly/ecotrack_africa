import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

async function createAdminUser() {
  try {
    console.log('Creating admin user...');
    await mongoose.connect('mongodb://localhost:27017/ecotrack_africa');
    
    // Define User schema inline since we can't import properly
    const userSchema = new mongoose.Schema({
      email: { type: String, required: true, unique: true },
      password_hash: { type: String, required: true },
      display_name: { type: String, required: true },
      role: { type: String, enum: ['user', 'admin', 'authority'], default: 'user' },
      country: { type: String, default: 'Rwanda' },
      status: { type: String, enum: ['active', 'suspended', 'banned'], default: 'active' },
      points: { type: Number, default: 0 },
      level: { type: Number, default: 1 },
      streak_days: { type: Number, default: 0 }
    }, { timestamps: true });
    
    const User = mongoose.model('User', userSchema);
    
    // Check if admin user already exists
    const existingAdmin = await User.findOne({ email: 'admin@ecotrack.com' });
    if (existingAdmin) {
      console.log('✅ Admin user already exists');
      return;
    }
    
    // Create admin user
    const password_hash = await bcrypt.hash('password123', 12);
    
    const adminUser = await User.create({
      email: 'admin@ecotrack.com',
      password_hash,
      display_name: 'Admin User',
      role: 'admin',
      country: 'Rwanda',
      status: 'active',
      points: 1000,
      level: 10,
      streak_days: 0
    });
    
    console.log('✅ Admin user created successfully:', adminUser.email);
    
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

createAdminUser();

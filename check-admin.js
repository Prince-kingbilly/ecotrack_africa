import mongoose from 'mongoose';

async function checkAdminUser() {
  try {
    console.log('Checking admin user in MongoDB...');
    await mongoose.connect('mongodb://localhost:27017/ecotrack_africa');
    
    // Define User schema inline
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
    
    // Check if admin user exists
    const adminUser = await User.findOne({ email: 'admin@ecotrack.com' });
    
    if (adminUser) {
      console.log('✅ Admin user found:', {
        email: adminUser.email,
        display_name: adminUser.display_name,
        role: adminUser.role,
        status: adminUser.status
      });
    } else {
      console.log('❌ Admin user not found!');
      
      // Create admin user
      console.log('Creating admin user...');
      const bcrypt = await import('bcryptjs');
      const password_hash = await bcrypt.default.hash('password123', 12);
      
      const newAdmin = await User.create({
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
      
      console.log('✅ Admin user created:', newAdmin.email);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

checkAdminUser();

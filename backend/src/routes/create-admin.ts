import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { findOne, insertOne } from '../db/mongodb-utils';
import { User } from '../models/User';
import { mongoose } from '../db/mongodb';

const router = Router();

// POST /api/create-admin - Create admin user (for development/testing)
router.post('/', async (req, res) => {
  try {
    const { email, password, display_name } = req.body;
    
    // Check if admin already exists
    const existingAdmin = await findOne(User, { email });
    if (existingAdmin) {
      return res.status(400).json({ 
        success: false, 
        error: 'Admin user already exists' 
      });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 12);
    
    // Create admin user
    const result = await insertOne(User, {
      email,
      password_hash,
      display_name,
      role: 'admin',
      country: 'Rwanda',
      status: 'active',
      points: 1000,
      level: 10,
      streak_days: 0,
      is_premium: true,
      admin_permissions: ['all'],
      created_at: new Date(),
      updated_at: new Date()
    });

    console.log('Admin user created:', { email, display_name, role: 'admin' });

    res.status(201).json({
      success: true,
      message: 'Admin user created successfully',
      admin: {
        id: result.insertedId,
        email,
        display_name,
        role: 'admin'
      }
    });
  } catch (error: any) {
    console.error('Create admin error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create admin user' 
    });
  }
});

// GET /api/create-admin/status - Check if admin exists
router.get('/status', async (req, res) => {
  try {
    const adminCount = await User.countDocuments({ role: 'admin' });
    
    res.json({
      success: true,
      admin_exists: adminCount > 0,
      admin_count: adminCount
    });
  } catch (error: any) {
    console.error('Check admin status error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to check admin status' 
    });
  }
});

export default router;

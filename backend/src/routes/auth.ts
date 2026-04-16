import { Router, Request } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { findOne, insertOne } from '../db/mongodb-utils';
import { User, IUser } from '../models/User';

const router = Router();

interface AuthRequest extends Request {
  user?: IUser;
}

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  display_name: z.string().min(2)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

// POST /api/auth/signup
router.post('/signup', async (req: AuthRequest, res) => {
  try {
    const { email, password, display_name } = signupSchema.parse(req.body);
    
    const existing = await findOne(User, { email });
    if (existing) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const password_hash = await bcrypt.hash(password, 12);
    
    const result = await insertOne(User, {
      email,
      password_hash,
      display_name,
      role: 'user',
      country: 'Rwanda',
      status: 'active',
      points: 0,
      level: 1,
      streak_days: 0
    });

    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET not set');
    
    const token = (jwt.sign as any)(
      { id: result.insertedId!, email, role: 'user' },
      secret,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({ token, user: { id: result.insertedId!, email, display_name, role: 'user' } });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(500).json({ error: 'Signup failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req: AuthRequest, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    
    console.log('🔑 Login attempt:', { email, password: '***' });
    
    const user = await findOne(User, { email });
    
    console.log('👤 User found:', user ? { email: user.email, role: user.role } : 'No user found');
    
    if (!user) {
      console.log('❌ No user found with email:', email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const passwordMatch = await bcrypt.compare(password, user.password_hash!);
    console.log('🔐 Password match:', passwordMatch);
    
    if (!passwordMatch) {
      console.log('❌ Password mismatch for email:', email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET not set');
    
    console.log('🔑 JWT_SECRET exists:', !!secret);
    
    const tokenPayload = { id: user._id, email: user.email, role: user.role };
    console.log('🎟 Token payload:', tokenPayload);
    
    try {
      const token = (jwt.sign as any)(
        tokenPayload,
        secret,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );
      
      console.log('🎫 Token generated:', token.substring(0, 50) + '...');
      
      res.json({ 
        token, 
        user: { 
          id: user._id, 
          email: user.email, 
          display_name: user.display_name,
          role: user.role,
          country: user.country
        } 
      });
    } catch (jwtError) {
      console.error('❌ JWT signing error:', jwtError);
      return res.status(500).json({ error: 'Login failed' });
    }
  } catch (error: any) {
    console.error('❌ Auth route error:', error);
    console.error('❌ Error name:', error.name);
    console.error('❌ Error message:', error.message);
    console.error('❌ Error stack:', error.stack);
    
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error('❌ Returning 500 error');
    res.status(500).json({ error: 'Login failed' });
  }
});

export default router;

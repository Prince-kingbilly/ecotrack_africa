import { Router, Request } from 'express';
import { authMiddleware } from '../middleware/auth';
import { insertOne, findOne } from '../db/mongodb-utils';
import { Tree } from '../models/Tree';
import { User } from '../models/User';
import { mongoose } from '../db/mongodb';

const router = Router();

interface AuthRequest extends Request {
  user?: { id: string; email: string; role: string };
}

// POST /api/trees - Plant a tree (TEMP: NO VALIDATION)
router.post('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    console.log('🌱 TEMP ROUTE: Planting tree without validation');
    console.log('Request body:', req.body);
    console.log('User:', req.user);
    
    const { 
      species, 
      location, 
      height,
      health_status,
      notes
    } = req.body;
    
    const user_id = req.user!.id;
    
    // Get user info
    const user = await findOne(User, { 
      _id: new mongoose.Types.ObjectId(user_id),
      status: 'active'
    });
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found or inactive' 
      });
    }
    
    console.log('User found:', user.display_name);
    
    // Create tree record (TEMP: NO VALIDATION)
    const treeData = {
      user_id: new mongoose.Types.ObjectId(user_id),
      species: species || 'Unknown',
      location: location || '',
      coordinates: null,
      planting_date: new Date(),
      height: height || 0,
      health_status: health_status || 'healthy',
      notes: notes || '',
      status: 'verified',
      estimated_co2_offset: 25, // Fixed value for testing
      created_at: new Date(),
      updated_at: new Date()
    };
    
    console.log('Tree data to insert:', treeData);
    
    const result = await insertOne(Tree, treeData);
    console.log('Insert result:', result);
    
    res.status(201).json({
      success: true,
      message: 'Tree planted successfully (TEMP ROUTE)',
      tree: {
        id: result.insertedId,
        ...treeData,
        user_name: user.display_name || user.email || 'Anonymous'
      }
    });
  } catch (error: any) {
    console.error('TEMP ROUTE Plant tree error:', error);
    console.error('Error stack:', error.stack);
    
    res.status(500).json({ 
      success: false, 
      error: error.message,
      stack: error.stack
    });
  }
});

export default router;

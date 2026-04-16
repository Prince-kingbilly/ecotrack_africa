import { Router, Request } from 'express';
import { authMiddleware } from '../middleware/auth';
import { find, findOne, count } from '../db/mongodb-utils';
import { Tree } from '../models/Tree';
import { mongoose } from '../db/mongodb';

const router = Router();

interface AuthRequest extends Request {
  user?: { id: string; email: string; role: string };
}

// GET /api/user/trees - Get user's trees (for frontend)
router.get('/trees', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const user_id = req.user!.id;
    const { status, species, location } = req.query;
    
    const filter: any = { 
      user_id: new mongoose.Types.ObjectId(user_id) 
    };
    
    if (status && status !== 'undefined') filter.health_status = status;
    if (species && species !== 'undefined') filter.species = species;
    if (location && location !== 'undefined') filter.location = { $regex: location, $options: 'i' };
    
    const trees = await find(Tree, filter, {
      sort: { created_at: -1 },
      limit: 100
    });
    
    res.json({
      success: true,
      data: trees,
      total: trees.length
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// GET /api/user/tree-stats - Get user tree statistics
router.get('/tree-stats', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const user_id = req.user!.id;
    
    const trees = await find(Tree, { 
      user_id: new mongoose.Types.ObjectId(user_id) 
    }, { limit: 1000 });
    
    const stats = {
      total: trees.length,
      by_species: {} as Record<string, number>,
      by_health: {} as Record<string, number>,
      avg_height: trees.length > 0 
        ? Math.round(trees.reduce((sum, tree: any) => sum + (tree.height || 0), 0) / trees.length * 10) / 10
        : 0,
      total_co2_offset: trees.reduce((sum, tree: any) => sum + (tree.estimated_co2_offset || 0), 0),
      this_month: trees.filter(tree => {
        const treeDate = new Date(tree.created_at);
        const now = new Date();
        return treeDate.getMonth() === now.getMonth() && 
               treeDate.getFullYear() === now.getFullYear();
      }).length
    };
    
    trees.forEach((tree: any) => {
      stats.by_species[tree.species || 'Unknown'] = (stats.by_species[tree.species || 'Unknown'] || 0) + 1;
      stats.by_health[tree.health_status || 'Unknown'] = (stats.by_health[tree.health_status || 'Unknown'] || 0) + 1;
    });
    
    res.json({
      success: true,
      stats
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// GET /api/user/tree-reminders - Get tree care reminders
router.get('/tree-reminders', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const user_id = req.user!.id;
    
    const trees = await find(Tree, { 
      user_id: new mongoose.Types.ObjectId(user_id) 
    });
    
    const reminders = trees.map(tree => {
      const lastCared = tree.last_cared_date || tree.created_at;
      const daysSinceCare = Math.floor((Date.now() - new Date(lastCared).getTime()) / (1000 * 60 * 60 * 24));
      
      let priority = 'low';
      if (daysSinceCare >= 35) priority = 'high';
      else if (daysSinceCare >= 25) priority = 'medium';
      
      return {
        tree_id: tree._id,
        tree_species: tree.species,
        location: tree.location,
        last_cared_date: lastCared,
        days_overdue: Math.max(0, daysSinceCare - 30),
        priority,
        health_status: tree.health_status
      };
    }).sort((a, b) => {
      const priorityOrder: Record<string, number> = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
    
    res.json({
      success: true,
      reminders,
      total: reminders.length,
      overdue: reminders.filter(r => r.days_overdue > 0).length
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

export default router;

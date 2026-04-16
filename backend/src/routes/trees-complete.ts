import { Router, Request } from 'express';
import { authMiddleware } from '../middleware/auth';
import { 
  insertOne, 
  find, 
  findOne, 
  updateOne, 
  count,
  deleteOne
} from '../db/mongodb-utils';
import { Tree } from '../models/Tree';
import { User } from '../models/User';
import { mongoose } from '../db/mongodb';
import { body, param, query, validationResult } from 'express-validator';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';

const router = Router();

// Apply security middleware
router.use(helmet());
router.use(compression());
router.use(morgan('combined'));

interface AuthRequest extends Request {
  user?: { id: string; email: string; role: string };
}

// Rate limiting for different endpoints
const plantTreeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50, // limit each user to 50 requests per hour
  message: { success: false, error: 'Too many trees planted. Please try again later.' }
});

const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per 15 minutes
});

// Validation rules
const treeValidationRules = [
  body('species').trim().isLength({ min: 2, max: 100 }).withMessage('Species must be between 2 and 100 characters'),
  body('location').optional().trim().isLength({ max: 500 }),
  body('coordinates').optional().isObject().withMessage('Coordinates must be an object'),
  body('coordinates.lat').optional().isFloat({ min: -90, max: 90 }).withMessage('Latitude must be between -90 and 90'),
  body('coordinates.lng').optional().isFloat({ min: -180, max: 180 }).withMessage('Longitude must be between -180 and 180'),
  body('planting_date').optional().isISO8601().toDate(),
  body('height').optional().isFloat({ min: 0, max: 100 }).withMessage('Height must be between 0 and 100'),
  body('health_status').optional().isIn(['healthy', 'moderate', 'poor', 'dead']).withMessage('Invalid health status'),
  body('notes').optional().trim().isLength({ max: 1000 }).withMessage('Notes too long')
];

const updateValidationRules = [
  param('id').isMongoId().withMessage('Invalid tree ID'),
  body('height').optional().isFloat({ min: 0, max: 100 }),
  body('health_status').optional().isIn(['healthy', 'moderate', 'poor', 'dead']),
  body('notes').optional().trim().isLength({ max: 1000 })
];

// Enhanced CO2 offset calculation with more species
function getSpeciesCo2Offset(species: string): number {
  const offsets: Record<string, number> = {
    'eucalyptus': 25, 
    'acacia': 20, 
    'mango': 15, 
    'bamboo': 30, 
    'baobab': 35,
    'pine': 22, 
    'neem': 18, 
    'oak': 28,
    'maple': 24,
    'cedar': 26,
    'teak': 32,
    'mahogany': 29,
    'walnut': 27,
    'cherry': 21,
    'apple': 16,
    'orange': 14,
    'lemon': 13,
    'coconut': 31,
    'palm': 23,
    'fig': 19,
    'birch': 17,
    'willow': 20,
    'ash': 22,
    'beech': 24,
    'elm': 23,
    'other': 15
  };
  const lowerSpecies = species.toLowerCase();
  return offsets[lowerSpecies] || 15;
}

// Calculate tree age and adjust CO2 offset
function calculateAdjustedCO2(tree: any): number {
  const baseOffset = getSpeciesCo2Offset(tree.species);
  const plantingDate = new Date(tree.planting_date);
  const now = new Date();
  const ageInYears = (now.getTime() - plantingDate.getTime()) / (1000 * 60 * 60 * 24 * 365);
  
  // CO2 offset increases with age, max at 10 years
  const ageFactor = Math.min(ageInYears / 10, 1);
  return Math.round(baseOffset * (0.5 + ageFactor * 0.5));
}

// POST /api/trees - Plant a tree
router.post('/', 
  authMiddleware, 
  plantTreeLimiter,
  treeValidationRules,
  async (req: AuthRequest, res) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }

      let { 
        species, 
        location, 
        coordinates, 
        planting_date,
        height,
        health_status,
        notes,
        tree_type,
        soil_type,
        watering_frequency
      } = req.body;
      
      const user_id = req.user!.id;
      
      // Check if user exists and is active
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
      
      // Validate coordinates if provided
      if (coordinates) {
        // Accept both lat/lng and latitude/longitude formats
        const lat = coordinates.lat || coordinates.latitude;
        const lng = coordinates.lng || coordinates.longitude;
        
        const isValidCoordinates = 
          typeof lat === 'number' && 
          typeof lng === 'number' &&
          lat >= -90 && lat <= 90 &&
          lng >= -180 && lng <= 180;
        
        if (!isValidCoordinates) {
          return res.status(400).json({
            success: false,
            error: 'Invalid coordinates format'
          });
        }
        
        // Normalize to lat/lng format
        coordinates = { lat, lng };
      }
      
      // Calculate estimated CO2 offset
      const estimated_co2_offset = getSpeciesCo2Offset(species);
      
      // Create tree record
      const treeData = {
        user_id: new mongoose.Types.ObjectId(user_id),
        species: species.trim(),
        location: location?.trim() || '',
        coordinates: coordinates || null,
        planting_date: planting_date ? new Date(planting_date) : new Date(),
        height: height || 0,
        health_status: health_status || 'healthy',
        notes: notes?.trim() || '',
        status: 'verified',
        estimated_co2_offset,
        tree_type: tree_type || 'unknown',
        soil_type: soil_type || 'unknown',
        watering_frequency: watering_frequency || 'unknown',
        last_updated: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      };
      
      const result = await insertOne(Tree, treeData);
      
      res.status(201).json({
        success: true,
        message: 'Tree planted successfully',
        tree: {
          id: result.insertedId,
          ...treeData,
          user_name: user.display_name || user.email || 'Anonymous'
        }
      });
    } catch (error: any) {
      console.error('Plant tree error:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
        code: error.code
      });
      
      // Handle duplicate key errors
      if (error.code === 11000) {
        return res.status(409).json({ 
          success: false, 
          error: 'Tree record already exists' 
        });
      }
      
      // Handle validation errors
      if (error.name === 'ValidationError') {
        return res.status(400).json({ 
          success: false, 
          error: 'Validation failed',
          details: error.message 
        });
      }
      
      // Handle MongoDB connection errors
      if (error.name === 'MongoNetworkError' || error.name === 'MongoTimeoutError') {
        return res.status(503).json({ 
          success: false, 
          error: 'Database connection error' 
        });
      }
      
      res.status(500).json({ 
        success: false, 
        error: error.message || 'Failed to plant tree. Please try again later.',
        debug: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
});

// GET /api/trees - Get user's trees with filtering
router.get('/', 
  authMiddleware,
  async (req: AuthRequest, res) => {
    try {
      const user_id = req.user!.id;
      const { 
        page = 1, 
        limit = 10, 
        species, 
        health_status,
        start_date,
        end_date,
        sort_by = 'created_at',
        sort_order = 'desc'
      } = req.query;
      
      // Build query filter
      const filter: any = { 
        user_id: new mongoose.Types.ObjectId(user_id) 
      };
      
      if (species) filter.species = species;
      if (health_status) filter.health_status = health_status;
      if (start_date || end_date) {
        filter.planting_date = {};
        if (start_date) filter.planting_date.$gte = new Date(start_date as string);
        if (end_date) filter.planting_date.$lte = new Date(end_date as string);
      }
      
      // Build sort object
      const sort: any = {};
      sort[sort_by as string] = sort_order === 'desc' ? -1 : 1;
      
      const trees = await find(Tree, filter, {
        sort,
        limit: Math.min(parseInt(limit as string), 100), // Max 100 per page
        skip: (parseInt(page as string) - 1) * parseInt(limit as string)
      });
      
      // Calculate adjusted CO2 for each tree
      const treesWithAdjustedCO2 = trees.map((tree: any) => ({
        ...tree,
        current_co2_offset: calculateAdjustedCO2(tree)
      }));
      
      const total = await count(Tree, filter);
      const totalPages = Math.ceil(total / parseInt(limit as string));
      
      res.json({
        success: true,
        data: treesWithAdjustedCO2,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: totalPages,
          has_next: parseInt(page as string) < totalPages,
          has_prev: parseInt(page as string) > 1
        },
        filters: { species, health_status, start_date, end_date }
      });
    } catch (error: any) {
      console.error('Get trees error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to retrieve trees' 
      });
    }
});

// GET /api/trees/total - Get enhanced tree statistics
router.get('/total', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const user_id = req.user!.id;
    
    const trees = await find(Tree, { 
      user_id: new mongoose.Types.ObjectId(user_id) 
    }, { limit: 10000 });
    
    const now = new Date();
    const stats = {
      total: trees.length,
      by_species: {} as Record<string, number>,
      by_health: {} as Record<string, number>,
      by_year: {} as Record<string, number>,
      avg_height: trees.length > 0 
        ? Math.round(trees.reduce((sum, tree: any) => sum + (tree.height || 0), 0) / trees.length * 10) / 10
        : 0,
      total_co2_offset: trees.reduce((sum, tree: any) => sum + (tree.estimated_co2_offset || 0), 0),
      current_co2_offset: trees.reduce((sum, tree: any) => sum + calculateAdjustedCO2(tree), 0),
      oldest_tree: null as any,
      newest_tree: null as any,
      survival_rate: 0
    };
    
    let healthyCount = 0;
    trees.forEach((tree: any) => {
      const species = tree.species || 'Unknown';
      const health = tree.health_status || 'Unknown';
      const year = new Date(tree.planting_date).getFullYear();
      
      stats.by_species[species] = (stats.by_species[species] || 0) + 1;
      stats.by_health[health] = (stats.by_health[health] || 0) + 1;
      stats.by_year[year] = (stats.by_year[year] || 0) + 1;
      
      if (health === 'healthy' || health === 'moderate') healthyCount++;
      
      if (!stats.oldest_tree || tree.planting_date < stats.oldest_tree.planting_date) {
        stats.oldest_tree = { species: tree.species, date: tree.planting_date };
      }
      if (!stats.newest_tree || tree.planting_date > stats.newest_tree.planting_date) {
        stats.newest_tree = { species: tree.species, date: tree.planting_date };
      }
    });
    
    stats.survival_rate = trees.length > 0 ? (healthyCount / trees.length) * 100 : 0;
    
    res.json({
      success: true,
      total: trees.length,
      stats,
      timestamp: new Date()
    });
  } catch (error: any) {
    console.error('Get trees total error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to retrieve statistics' 
    });
  }
});

// PATCH /api/trees/:id - Update tree
router.patch('/:id', 
  authMiddleware,
  updateValidationRules,
  async (req: AuthRequest, res) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }
      
      const treeId = req.params.id;
      const { height, health_status, notes, location, coordinates } = req.body;
      const user_id = req.user!.id;
      
      // Verify tree ownership
      const tree = await findOne(Tree, { 
        _id: new mongoose.Types.ObjectId(treeId), 
        user_id: new mongoose.Types.ObjectId(user_id) 
      });
      
      if (!tree) {
        return res.status(404).json({ 
          success: false, 
          error: 'Tree not found or access denied' 
        });
      }
      
      const updateData: any = { 
        updated_at: new Date(),
        last_updated: new Date()
      };
      
      if (height !== undefined && height >= 0 && height <= 100) updateData.height = height;
      if (health_status !== undefined) updateData.health_status = health_status;
      if (notes !== undefined) updateData.notes = notes.trim();
      if (location !== undefined) updateData.location = location.trim();
      if (coordinates !== undefined) updateData.coordinates = coordinates;
      
      // Recalculate CO2 offset if health status changed significantly
      if (health_status && ['healthy', 'moderate'].includes(health_status)) {
        updateData.estimated_co2_offset = getSpeciesCo2Offset(tree.species);
      } else if (health_status === 'dead') {
        updateData.estimated_co2_offset = 0;
      }
      
      await updateOne(Tree, { _id: treeId }, updateData);
      
      // Get updated tree
      const updatedTree = await findOne(Tree, { _id: treeId });
      
      res.json({
        success: true,
        message: 'Tree updated successfully',
        tree: updatedTree
      });
    } catch (error: any) {
      console.error('Update tree error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to update tree' 
      });
    }
});

// DELETE /api/trees/:id - Delete tree (admin only or with proper authorization)
router.delete('/:id', 
  authMiddleware,
  param('id').isMongoId(),
  async (req: AuthRequest, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }
      
      const treeId = req.params.id;
      const user_id = req.user!.id;
      const user_role = req.user!.role;
      
      // Verify tree ownership or admin role
      const tree = await findOne(Tree, { _id: new mongoose.Types.ObjectId(treeId) });
      
      if (!tree) {
        return res.status(404).json({ 
          success: false, 
          error: 'Tree not found' 
        });
      }
      
      if (tree.user_id.toString() !== user_id && user_role !== 'admin') {
        return res.status(403).json({ 
          success: false, 
          error: 'Access denied' 
        });
      }
      
      await deleteOne(Tree, { _id: treeId });
      
      // Update user statistics
      await updateOne(
        User, 
        { _id: tree.user_id },
        { 
          $inc: { 
            total_trees_planted: -1,
            total_co2_offset: -tree.estimated_co2_offset
          }
        }
      );
      
      res.json({
        success: true,
        message: 'Tree deleted successfully'
      });
    } catch (error: any) {
      console.error('Delete tree error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to delete tree' 
      });
    }
});

// GET /api/trees/leaderboard - Enhanced leaderboard
router.get('/leaderboard', publicLimiter, async (req: Request, res) => {
  try {
    const { limit = 10, period = 'all' } = req.query;
    const limitNum = Math.min(parseInt(limit as string), 50);
    
    // Build date filter based on period
    const dateFilter: any = {};
    if (period === 'month') {
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
      dateFilter.created_at = { $gte: oneMonthAgo };
    } else if (period === 'year') {
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
      dateFilter.created_at = { $gte: oneYearAgo };
    }
    
    const trees = await find(Tree, dateFilter, { limit: 10000 });
    
    // Group by user and calculate stats
    const userStats = new Map();
    
    trees.forEach((tree: any) => {
      const userId = tree.user_id.toString();
      if (!userStats.has(userId)) {
        userStats.set(userId, {
          user_id: userId,
          trees_planted: 0,
          total_co2: 0,
          unique_species: new Set(),
          last_planted: null
        });
      }
      const stats = userStats.get(userId);
      stats.trees_planted++;
      stats.total_co2 += calculateAdjustedCO2(tree);
      stats.unique_species.add(tree.species);
      if (!stats.last_planted || tree.created_at > stats.last_planted) {
        stats.last_planted = tree.created_at;
      }
    });
    
    // Convert to array and sort
    const leaderboardArray = Array.from(userStats.values())
      .map(stat => ({
        ...stat,
        unique_species_count: stat.unique_species.size
      }))
      .sort((a, b) => b.trees_planted - a.trees_planted)
      .slice(0, limitNum);
    
    // Enrich with user info
    const leaderboard = await Promise.all(leaderboardArray.map(async (entry, index) => {
      const user = await findOne(User, { _id: entry.user_id });
      return {
        rank: index + 1,
        user_id: entry.user_id,
        display_name: user?.display_name || user?.email?.split('@')[0] || 'Anonymous',
        avatar: user?.avatar || null,
        trees_planted: entry.trees_planted,
        total_co2: Math.round(entry.total_co2),
        unique_species: entry.unique_species_count,
        last_planted: entry.last_planted,
        is_premium: user?.is_premium || false
      };
    }));
    
    res.json({
      success: true,
      leaderboard,
      period,
      total_users: userStats.size,
      timestamp: new Date()
    });
  } catch (error: any) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to retrieve leaderboard' 
    });
  }
});

// GET /api/trees/species - Get all available species
router.get('/species', publicLimiter, async (req: Request, res) => {
  try {
    const species = await find(Tree, {}, { 
      distinct: 'species',
      limit: 100 
    });
    
    const speciesWithInfo = species.map((s: string) => ({
      name: s,
      co2_offset: getSpeciesCo2Offset(s),
      common_name: getCommonName(s),
      recommended: ['eucalyptus', 'bamboo', 'oak', 'maple'].includes(s.toLowerCase())
    }));
    
    res.json({
      success: true,
      species: speciesWithInfo.sort((a, b) => a.name.localeCompare(b.name))
    });
  } catch (error: any) {
    console.error('Get species error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to retrieve species' 
    });
  }
});

// Helper function to get common names
function getCommonName(species: string): string {
  const commonNames: Record<string, string> = {
    'eucalyptus': 'Eucalyptus Tree',
    'acacia': 'Acacia Tree',
    'mango': 'Mango Tree',
    'bamboo': 'Bamboo',
    'baobab': 'Baobab Tree',
    'pine': 'Pine Tree',
    'neem': 'Neem Tree',
    'oak': 'Oak Tree',
    'maple': 'Maple Tree',
    'cedar': 'Cedar Tree',
    'teak': 'Teak Tree',
    'mahogany': 'Mahogany Tree'
  };
  return commonNames[species.toLowerCase()] || species;
}

// Health check endpoint
router.get('/health', async (req: Request, res) => {
  try {
    const treeCount = await count(Tree, {});
    res.json({
      status: 'healthy',
      timestamp: new Date(),
      tree_count: treeCount,
      version: '1.0.0'
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date(),
      error: 'Database connection failed'
    });
  }
});

export default router;
import { Router, Request } from 'express';
import { authMiddleware } from '../middleware/auth';
import { 
  insertOne, 
  find, 
  findOne, 
  updateOne, 
  count, 
  paginate
} from '../db/mongodb-utils';
import { Tree } from '../models/Tree';
import { TreeGroup } from '../models/TreeGroup';
import { TreeChallenge } from '../models/TreeChallenge';
import { TreeCare } from '../models/TreeCare';
import { User } from '../models/User';
import { mongoose } from '../db/mongodb';

const router = Router();

interface AuthRequest extends Request {
  user?: { id: string; email: string; role: string };
}

// ==================== TREE RECORDING ENDPOINTS ====================

// POST /api/trees/plant - Record a planted tree
router.post('/plant', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { 
      species, 
      location, 
      coordinates, 
      planting_date,
      height,
      health_status,
      notes,
      group_id,
      challenge_id,
      images
    } = req.body;
    const user_id = req.user!.id;
    
    const treeRecord = {
      user_id,
      species: species || 'Unknown',
      location: location || '',
      coordinates: coordinates || null,
      planting_date: planting_date ? new Date(planting_date) : new Date(),
      height: height || 0,
      health_status: health_status || 'Healthy',
      notes: notes || '',
      group_id: group_id || null,
      challenge_id: challenge_id || null,
      images: images || [],
      created_at: new Date(),
      updated_at: new Date()
    };
    
    const result = await insertOne(Tree, treeRecord);
    
    // Calculate CO2 offset based on species
    const co2Offset = getSpeciesCo2Offset(treeRecord.species);
    await updateOne(Tree, { _id: result.insertedId }, { 
      estimated_co2_offset: co2Offset 
    });
    
    // Get user info for response
    const user = await findOne(User, { _id: user_id });
    
    res.status(201).json({
      success: true,
      message: 'Tree recorded successfully',
      tree: {
        id: result.insertedId,
        ...treeRecord,
        estimated_co2_offset: co2Offset,
        user_name: user?.display_name || 'Anonymous'
      }
    });
  } catch (error: any) {
    console.error('Plant tree error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// GET /api/trees/total - Get total trees planted
router.get('/total', async (req: Request, res) => {
  try {
    const { user_id, group_id, time_range } = req.query;
    
    const filter: any = {};
    if (user_id) filter.user_id = user_id;
    if (group_id) filter.group_id = group_id;
    
    if (time_range && time_range !== 'all') {
      const now = new Date();
      let startDate = new Date();
      
      switch(time_range) {
        case 'week':
          startDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(now.getMonth() - 1);
          break;
        case 'year':
          startDate.setFullYear(now.getFullYear() - 1);
          break;
      }
      filter.planting_date = { $gte: startDate };
    }
    
    const totalTrees = await count(Tree, filter);
    
    // Get statistics
    const trees = await find(Tree, filter, { limit: 1000 });
    const stats = {
      total: totalTrees,
      by_species: {} as Record<string, number>,
      by_health: {} as Record<string, number>,
      avg_height: trees.length > 0 
        ? Math.round(trees.reduce((sum, tree: any) => sum + (tree.height || 0), 0) / trees.length)
        : 0,
      this_month: await count(Tree, {
        ...filter,
        planting_date: { $gte: new Date(new Date().setDate(1)) }
      }),
      total_co2_offset: trees.reduce((sum, tree: any) => sum + (tree.estimated_co2_offset || 0), 0)
    };
    
    trees.forEach((tree: any) => {
      stats.by_species[tree.species || 'Unknown'] = (stats.by_species[tree.species || 'Unknown'] || 0) + 1;
      stats.by_health[tree.health_status || 'Unknown'] = (stats.by_health[tree.health_status || 'Unknown'] || 0) + 1;
    });
    
    res.json({
      success: true,
      total: totalTrees,
      stats
    });
  } catch (error: any) {
    console.error('Get trees total error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// GET /api/trees - Get user's trees
router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const user_id = req.user!.id;
    const { page = 1, limit = 10, status, species } = req.query;
    
    const filter: any = { user_id };
    if (status && status !== 'all') filter.health_status = status;
    if (species && species !== 'all') filter.species = species;
    
    const options = {
      sort: { created_at: -1 },
      limit: parseInt(limit as string),
      skip: (parseInt(page as string) - 1) * parseInt(limit as string)
    };
    
    const trees = await find(Tree, filter, options);
    
    // Enrich with user info
    const enrichedTrees = await Promise.all(trees.map(async (tree: any) => {
      const user = await findOne(User, { _id: tree.user_id });
      return {
        ...tree,
        user_name: user?.display_name || 'Anonymous'
      };
    }));
    
    const total = await count(Tree, filter);
    
    res.json({
      success: true,
      data: enrichedTrees,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error: any) {
    console.error('Get trees error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// PATCH /api/trees/:id/update - Update tree growth details
router.patch('/:id/update', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const treeId = req.params.id;
    const { height, health_status, notes, last_cared_date, images } = req.body;
    const user_id = req.user!.id;
    
    // Verify tree ownership
    const tree = await findOne(Tree, { _id: treeId, user_id });
    if (!tree) {
      return res.status(404).json({ 
        success: false, 
        error: 'Tree not found or access denied' 
      });
    }
    
    const updateData: any = { updated_at: new Date() };
    if (height !== undefined) updateData.height = height;
    if (health_status !== undefined) updateData.health_status = health_status;
    if (notes !== undefined) updateData.notes = notes;
    if (last_cared_date !== undefined) updateData.last_cared_date = new Date(last_cared_date);
    if (images !== undefined) updateData.images = images;
    
    const result = await updateOne(Tree, { _id: treeId }, updateData);
    
    // Create growth record if height updated
    if (height !== undefined) {
      await insertOne(TreeCare, {
        tree_id: treeId,
        user_id,
        care_type: 'growth_update',
        notes: `Height updated to ${height}cm`,
        care_date: new Date(),
        created_at: new Date()
      });
    }
    
    res.json({
      success: true,
      message: 'Tree updated successfully',
      tree: { ...tree, ...updateData }
    });
  } catch (error: any) {
    console.error('Update tree error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// ==================== CARE REMINDERS ENDPOINTS ====================

// GET /api/trees/reminders - Get care reminders for user's trees
router.get('/reminders', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const user_id = req.user!.id;
    
    // Get user's trees
    const trees = await find(Tree, { user_id });
    
    // Calculate next care dates based on last cared date
    const reminders = trees.map(tree => {
      const lastCared = tree.last_cared_date || tree.planting_date;
      const daysSinceCare = Math.floor((new Date().getTime() - new Date(lastCared).getTime()) / (1000 * 60 * 60 * 24));
      
      let nextCareDate = new Date(lastCared);
      nextCareDate.setDate(nextCareDate.getDate() + 30); // Monthly care reminder
      
      let priority = 'low';
      if (daysSinceCare >= 35) priority = 'high';
      else if (daysSinceCare >= 25) priority = 'medium';
      
      return {
        tree_id: tree._id,
        tree_species: tree.species,
        location: tree.location,
        last_cared_date: tree.last_cared_date || tree.planting_date,
        next_care_date: nextCareDate,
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
    console.error('Get reminders error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// POST /api/trees/:id/care - Mark tree as cared for
router.post('/:id/care', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const treeId = req.params.id;
    const { care_type, notes, images } = req.body;
    const user_id = req.user!.id;
    
    // Verify tree ownership
    const tree = await findOne(Tree, { _id: treeId, user_id });
    if (!tree) {
      return res.status(404).json({ 
        success: false, 
        error: 'Tree not found or access denied' 
      });
    }
    
    // Update tree
    await updateOne(Tree, { _id: treeId }, {
      last_cared_date: new Date(),
      health_status: 'Healthy',
      updated_at: new Date()
    });
    
    // Create care record
    const careRecord = {
      tree_id: treeId,
      user_id,
      care_type: care_type || 'general',
      notes: notes || '',
      images: images || [],
      care_date: new Date(),
      created_at: new Date()
    };
    
    await insertOne(TreeCare, careRecord);
    
    res.json({
      success: true,
      message: 'Tree care recorded successfully',
      care_record: careRecord
    });
  } catch (error: any) {
    console.error('Tree care error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// ==================== GROUPS AND CHALLENGES ENDPOINTS ====================

// GET /api/trees/groups - Get tree planting groups
router.get('/groups', async (req: Request, res) => {
  try {
    const { user_id } = req.query;
    
    const filter: any = { status: 'active' };
    if (user_id) {
      filter.$or = [
        { created_by: user_id },
        { members: user_id }
      ];
    }
    
    const groups = await find(TreeGroup, filter, {
      sort: { created_at: -1 }
    });
    
    const enrichedGroups = await Promise.all(groups.map(async (group: any) => {
      const memberCount = group.members ? group.members.length : 0;
      const treeCount = await count(Tree, { group_id: group._id });
      
      return {
        ...group,
        member_count: memberCount,
        tree_count: treeCount,
        is_member: user_id ? (group.members || []).includes(user_id) : false
      };
    }));
    
    res.json({
      success: true,
      groups: enrichedGroups,
      total: enrichedGroups.length
    });
  } catch (error: any) {
    console.error('Get groups error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// POST /api/trees/groups - Create tree planting group
router.post('/groups', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { name, description, location, is_private } = req.body;
    const user_id = req.user!.id;
    
    const group = {
      name: name || 'Tree Planting Group',
      description: description || '',
      location: location || '',
      created_by: user_id,
      members: [user_id],
      is_private: is_private || false,
      status: 'active',
      created_at: new Date(),
      updated_at: new Date()
    };
    
    const result = await insertOne(TreeGroup, group);
    
    res.status(201).json({
      success: true,
      message: 'Group created successfully',
      group: {
        id: result.insertedId,
        ...group
      }
    });
  } catch (error: any) {
    console.error('Create group error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// POST /api/trees/groups/:id/join - Join a tree planting group
router.post('/groups/:id/join', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const groupId = req.params.id;
    const user_id = req.user!.id;
    
    const group = await findOne(TreeGroup, { _id: groupId });
    if (!group) {
      return res.status(404).json({ 
        success: false, 
        error: 'Group not found' 
      });
    }
    
    if (group.members && group.members.includes(user_id)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Already a member of this group' 
      });
    }
    
    await updateOne(TreeGroup, { _id: groupId }, {
      $push: { members: user_id },
      updated_at: new Date()
    });
    
    res.json({
      success: true,
      message: 'Joined group successfully'
    });
  } catch (error: any) {
    console.error('Join group error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// GET /api/trees/challenges - Get tree planting challenges
router.get('/challenges', async (req: Request, res) => {
  try {
    const { status, user_id } = req.query;
    
    const filter: any = {};
    if (status && status !== 'all') filter.status = status;
    
    const challenges = await find(TreeChallenge, filter, {
      sort: { created_at: -1 }
    });
    
    const enrichedChallenges = await Promise.all(challenges.map(async (challenge: any) => {
      const participantCount = challenge.participants ? challenge.participants.length : 0;
      const treeCount = await count(Tree, { challenge_id: challenge._id });
      
      return {
        ...challenge,
        participant_count: participantCount,
        tree_count: treeCount,
        is_participating: user_id ? (challenge.participants || []).includes(user_id) : false
      };
    }));
    
    res.json({
      success: true,
      challenges: enrichedChallenges,
      total: enrichedChallenges.length
    });
  } catch (error: any) {
    console.error('Get challenges error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// POST /api/trees/challenges/:id/join - Join a tree planting challenge
router.post('/challenges/:id/join', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const challengeId = req.params.id;
    const user_id = req.user!.id;
    
    const challenge = await findOne(TreeChallenge, { _id: challengeId });
    if (!challenge) {
      return res.status(404).json({ 
        success: false, 
        error: 'Challenge not found' 
      });
    }
    
    if (challenge.participants && challenge.participants.includes(user_id)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Already participating in this challenge' 
      });
    }
    
    await updateOne(TreeChallenge, { _id: challengeId }, {
      $push: { participants: user_id },
      updated_at: new Date()
    });
    
    res.json({
      success: true,
      message: 'Joined challenge successfully'
    });
  } catch (error: any) {
    console.error('Join challenge error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// ==================== LEADERBOARDS AND IMPACT ENDPOINTS ====================

// GET /api/trees/leaderboard - Get tree planting leaderboard
router.get('/leaderboard', async (req: Request, res) => {
  try {
    const { time_range = 'all', type = 'individual' } = req.query;
    
    let dateFilter = {};
    if (time_range !== 'all') {
      const now = new Date();
      let startDate = new Date();
      
      switch(time_range) {
        case 'week':
          startDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(now.getMonth() - 1);
          break;
        case 'year':
          startDate.setFullYear(now.getFullYear() - 1);
          break;
      }
      dateFilter = { planting_date: { $gte: startDate } };
    }
    
    if (type === 'individual') {
      // Individual leaderboard
      const trees = await find(Tree, dateFilter, { limit: 1000 });
      
      // Group by user and calculate stats
      const userStats = new Map();
      
      trees.forEach((tree: any) => {
        const userId = tree.user_id;
        if (!userStats.has(userId)) {
          userStats.set(userId, {
            user_id: userId,
            trees_planted: 0,
            total_height: 0,
            total_co2: 0
          });
        }
        const stats = userStats.get(userId);
        stats.trees_planted++;
        stats.total_height += tree.height || 0;
        stats.total_co2 += tree.estimated_co2_offset || 0;
      });
      
      // Convert to array and sort
      const leaderboardArray = Array.from(userStats.values())
        .sort((a, b) => b.trees_planted - a.trees_planted)
        .slice(0, 50);
      
      // Enrich with user info
      const leaderboard = await Promise.all(leaderboardArray.map(async (entry, index) => {
        const user = await findOne(User, { _id: entry.user_id });
        return {
          user_id: entry.user_id,
          display_name: user?.display_name || 'Anonymous',
          avatar_url: user?.avatar_url || '',
          trees_planted: entry.trees_planted,
          total_height: entry.total_height,
          total_co2: entry.total_co2,
          rank: index + 1
        };
      }));
      
      res.json({
        success: true,
        leaderboard,
        total: leaderboard.length
      });
      
    } else if (type === 'groups') {
      // Group leaderboard
      const trees = await find(Tree, { 
        ...dateFilter, 
        group_id: { $ne: null } 
      }, { limit: 1000 });
      
      // Group by group_id and calculate stats
      const groupStats = new Map();
      
      trees.forEach((tree: any) => {
        const groupId = tree.group_id;
        if (!groupStats.has(groupId)) {
          groupStats.set(groupId, {
            group_id: groupId,
            trees_planted: 0
          });
        }
        const stats = groupStats.get(groupId);
        stats.trees_planted++;
      });
      
      // Convert to array and sort
      const leaderboardArray = Array.from(groupStats.values())
        .sort((a, b) => b.trees_planted - a.trees_planted)
        .slice(0, 50);
      
      // Enrich with group info
      const leaderboard = await Promise.all(leaderboardArray.map(async (entry, index) => {
        const group = await findOne(TreeGroup, { _id: entry.group_id });
        return {
          group_id: entry.group_id,
          group_name: group?.name || 'Unknown Group',
          trees_planted: entry.trees_planted,
          member_count: group?.members ? group.members.length : 0,
          rank: index + 1
        };
      }));
      
      res.json({
        success: true,
        leaderboard,
        total: leaderboard.length
      });
    }
  } catch (error: any) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// GET /api/trees/impact - Get environmental impact statistics
router.get('/impact', async (req: Request, res) => {
  try {
    const { time_range = 'all' } = req.query;
    
    let dateFilter = {};
    if (time_range !== 'all') {
      const now = new Date();
      let startDate = new Date();
      
      switch(time_range) {
        case 'week':
          startDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(now.getMonth() - 1);
          break;
        case 'year':
          startDate.setFullYear(now.getFullYear() - 1);
          break;
      }
      dateFilter = { planting_date: { $gte: startDate } };
    }
    
    const trees = await find(Tree, dateFilter, { limit: 10000 });
    
    // Calculate impact metrics
    const impact: any = {
      total_trees: trees.length,
      co2_absorbed_kg: trees.length * 21.77, // Average tree absorbs 21.77 kg CO2 per year
      oxygen_produced_kg: trees.length * 118, // Average tree produces 118 kg oxygen per year
      carbon_sequestered_tons: (trees.length * 21.77) / 1000,
      area_covered_hectares: trees.length * 0.01, // Assume each tree covers 0.01 hectares
      biodiversity_score: Math.min(100, trees.length * 0.5), // Simple calculation
      water_filtered_liters: trees.length * 37854, // Average tree filters 37,854 liters per year
      air_quality_improvement: Math.min(100, trees.length * 0.3), // Simple score
      soil_health_improved: Math.min(100, trees.length * 0.2), // Simple score
      climate_resilience: Math.min(100, trees.length * 0.1) // Simple score
    };
    
    // Species diversity
    const speciesCount: Record<string, number> = {};
    trees.forEach((tree: any) => {
      speciesCount[tree.species || 'Unknown'] = (speciesCount[tree.species || 'Unknown'] || 0) + 1;
    });
    
    impact.species_diversity = Object.keys(speciesCount).length;
    impact.most_common_species = Object.keys(speciesCount).reduce((a, b) => 
      speciesCount[a] > speciesCount[b] ? a : b
    );
    
    // Health distribution
    const healthCount: Record<string, number> = {};
    trees.forEach((tree: any) => {
      healthCount[tree.health_status || 'Unknown'] = (healthCount[tree.health_status || 'Unknown'] || 0) + 1;
    });
    
    impact.health_distribution = healthCount;
    impact.healthy_trees_percentage = trees.length > 0 
      ? Math.round((healthCount['Healthy'] || 0) / trees.length * 100)
      : 0;
    
    res.json({
      success: true,
      impact,
      time_range
    });
  } catch (error: any) {
    console.error('Get impact error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Helper function to get CO2 offset for species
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
    'other': 15
  };
  const lowerSpecies = species.toLowerCase();
  return offsets[lowerSpecies] || 15;
}

export default router;

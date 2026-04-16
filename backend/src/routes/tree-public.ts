import { Router } from 'express';
import { find } from '../db/mongodb-utils';
import { Tree } from '../models/Tree';
import { User } from '../models/User';

const router = Router();

// GET /api/tree/groups - Get tree groups by species
router.get('/groups', async (req, res) => {
  try {
    const trees = await find(Tree, {}, { limit: 1000 });
    
    const groups: Record<string, any> = {};
    
    trees.forEach((tree: any) => {
      const species = tree.species || 'Unknown';
      if (!groups[species]) {
        groups[species] = {
          species,
          count: 0,
          total_co2: 0,
          avg_height: 0,
          locations: []
        };
      }
      
      groups[species].count++;
      groups[species].total_co2 += tree.estimated_co2_offset || 0;
      groups[species].avg_height += tree.height || 0;
      
      if (tree.location && !groups[species].locations.includes(tree.location)) {
        groups[species].locations.push(tree.location);
      }
    });
    
    // Calculate averages
    Object.values(groups).forEach((group: any) => {
      group.avg_height = group.count > 0 ? Math.round(group.avg_height / group.count * 10) / 10 : 0;
      group.total_co2 = Math.round(group.total_co2);
    });
    
    res.json({
      success: true,
      groups: Object.values(groups).sort((a, b) => b.count - a.count)
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// GET /api/tree/leaderboard - Public leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const trees = await find(Tree, { status: 'verified' }, { limit: 1000 });
    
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
      stats.total_co2 += tree.estimated_co2_offset || 0;
      stats.unique_species.add(tree.species);
      if (!stats.last_planted || tree.created_at > stats.last_planted) {
        stats.last_planted = tree.created_at;
      }
    });
    
    const leaderboardArray = Array.from(userStats.values())
      .map(stat => ({
        ...stat,
        unique_species_count: stat.unique_species.size
      }))
      .sort((a, b) => b.trees_planted - a.trees_planted)
      .slice(0, 50);
    
    const leaderboard = await Promise.all(leaderboardArray.map(async (entry, index) => {
      const user = await findOne(User, { _id: entry.user_id });
      return {
        rank: index + 1,
        user_id: entry.user_id,
        display_name: user?.display_name || user?.email?.split('@')[0] || 'Anonymous',
        avatar: user?.profile_image || null,
        trees_planted: entry.trees_planted,
        total_co2: Math.round(entry.total_co2),
        unique_species: entry.unique_species_count,
        last_planted: entry.last_planted
      };
    }));
    
    res.json({
      success: true,
      leaderboard,
      total_users: userStats.size
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

export default router;

import { Router } from 'express';
import { insertOne } from '../db/mongodb-utils';
import { Tree } from '../models/Tree';
import { User } from '../models/User';
import { mongoose } from '../db/mongodb';

const router = Router();

// POST /api/trees/init-sample-data - Initialize sample tree data
router.post('/init-sample-data', async (req, res) => {
  try {
    console.log('Starting sample tree data initialization...');
    
    // First, let's check if we have any users
    const users = await User.find().limit(1);
    if (users.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No users found in database. Please create a user first.'
      });
    }
    
    const sampleUser = users[0];
    console.log(`Using user: ${sampleUser.display_name} (${sampleUser._id})`);
    
    // Sample tree data
    const sampleTrees = [
      {
        user_id: sampleUser._id,
        species: 'Oak Tree',
        location: 'Community Garden, Kigali',
        coordinates: {
          latitude: -1.9441,
          longitude: 30.0619
        },
        planting_date: new Date('2024-01-15'),
        height: 150,
        health_status: 'healthy',
        notes: 'Healthy young oak tree with good sunlight exposure',
        status: 'verified',
        estimated_co2_offset: 28,
        images: [],
        created_at: new Date('2024-01-15'),
        updated_at: new Date('2024-01-15')
      },
      {
        user_id: sampleUser._id,
        species: 'Eucalyptus',
        location: 'Nyabugogo Park, Kigali',
        coordinates: {
          latitude: -1.9536,
          longitude: 30.0608
        },
        planting_date: new Date('2024-02-20'),
        height: 200,
        health_status: 'healthy',
        notes: 'Fast-growing eucalyptus, good for timber',
        status: 'verified',
        estimated_co2_offset: 25,
        images: [],
        created_at: new Date('2024-02-20'),
        updated_at: new Date('2024-02-20')
      },
      {
        user_id: sampleUser._id,
        species: 'Mango Tree',
        location: 'Kacyiru, Kigali',
        coordinates: {
          latitude: -1.9472,
          longitude: 30.0897
        },
        planting_date: new Date('2024-03-10'),
        height: 120,
        health_status: 'healthy',
        notes: 'Fruit-bearing mango tree, will provide food',
        status: 'verified',
        estimated_co2_offset: 15,
        images: [],
        created_at: new Date('2024-03-10'),
        updated_at: new Date('2024-03-10')
      },
      {
        user_id: sampleUser._id,
        species: 'Pine Tree',
        location: 'Mount Kigali',
        coordinates: {
          latitude: -1.9536,
          longitude: 30.0415
        },
        planting_date: new Date('2024-01-25'),
        height: 180,
        health_status: 'healthy',
        notes: 'Evergreen pine tree, good for air quality',
        status: 'verified',
        estimated_co2_offset: 22,
        images: [],
        created_at: new Date('2024-01-25'),
        updated_at: new Date('2024-01-25')
      },
      {
        user_id: sampleUser._id,
        species: 'Acacia',
        location: 'Kimihurura, Kigali',
        coordinates: {
          latitude: -1.9441,
          longitude: 30.0619
        },
        planting_date: new Date('2024-02-15'),
        height: 100,
        health_status: 'stressed',
        notes: 'Young acacia tree needs more water',
        status: 'verified',
        estimated_co2_offset: 20,
        images: [],
        created_at: new Date('2024-02-15'),
        updated_at: new Date('2024-02-15')
      },
      {
        user_id: sampleUser._id,
        species: 'Baobab',
        location: 'Nyamirambo, Kigali',
        coordinates: {
          latitude: -1.9367,
          longitude: 30.0526
        },
        planting_date: new Date('2024-01-05'),
        height: 80,
        health_status: 'healthy',
        notes: 'Rare baobab tree, very important for biodiversity',
        status: 'verified',
        estimated_co2_offset: 35,
        images: [],
        created_at: new Date('2024-01-05'),
        updated_at: new Date('2024-01-05')
      },
      {
        user_id: sampleUser._id,
        species: 'Neem Tree',
        location: 'Kicukiro, Kigali',
        coordinates: {
          latitude: -1.9964,
          longitude: 30.0735
        },
        planting_date: new Date('2024-03-01'),
        height: 140,
        health_status: 'healthy',
        notes: 'Medicinal neem tree, multiple benefits',
        status: 'verified',
        estimated_co2_offset: 18,
        images: [],
        created_at: new Date('2024-03-01'),
        updated_at: new Date('2024-03-01')
      },
      {
        user_id: sampleUser._id,
        species: 'Bamboo',
        location: 'Gikondo, Kigali',
        coordinates: {
          latitude: -1.9603,
          longitude: 30.0700
        },
        planting_date: new Date('2024-02-28'),
        height: 300,
        health_status: 'healthy',
        notes: 'Fast-growing bamboo, good for construction',
        status: 'verified',
        estimated_co2_offset: 30,
        images: [],
        created_at: new Date('2024-02-28'),
        updated_at: new Date('2024-02-28')
      }
    ];

    // Insert sample trees
    const insertedTrees = [];
    for (const treeData of sampleTrees) {
      try {
        const result = await insertOne(Tree, treeData);
        insertedTrees.push({
          id: result.insertedId,
          species: treeData.species,
          location: treeData.location,
          height: treeData.height,
          health_status: treeData.health_status
        });
        console.log(`Inserted tree: ${treeData.species} at ${treeData.location}`);
      } catch (error) {
        console.error(`Failed to insert tree ${treeData.species}:`, error);
      }
    }

    res.json({
      success: true,
      message: 'Sample tree data initialized successfully',
      inserted_count: insertedTrees.length,
      trees: insertedTrees
    });

  } catch (error: any) {
    console.error('Initialize sample data error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/trees/check-data - Check if tree data exists
router.get('/check-data', async (req, res) => {
  try {
    const treeCount = await Tree.countDocuments();
    const userCount = await User.countDocuments();
    
    res.json({
      success: true,
      tree_count: treeCount,
      user_count: userCount,
      has_trees: treeCount > 0,
      has_users: userCount > 0,
      message: treeCount > 0 
        ? `Found ${treeCount} trees in database` 
        : 'No trees found in database'
    });
  } catch (error: any) {
    console.error('Check data error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE /api/trees/clear-all - Clear all tree data (for testing)
router.delete('/clear-all', async (req, res) => {
  try {
    const result = await Tree.deleteMany({});
    
    res.json({
      success: true,
      message: 'All tree data cleared successfully',
      deleted_count: result.deletedCount
    });
  } catch (error: any) {
    console.error('Clear data error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;

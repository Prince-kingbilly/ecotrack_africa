const mongoose = require('mongoose');
const path = require('path');

// Add src directory to require path
process.env.NODE_PATH = path.join(__dirname, 'src');
require('module').Module._initPaths();

async function debugTree() {
  try {
    console.log('=== Debug Tree Planting ===\n');
    
    // Connect to DB
    const { connectDB } = require('./db/mongodb');
    await connectDB();
    console.log('✅ Connected to MongoDB');
    
    // Check Tree model
    const { Tree } = require('./models/Tree');
    console.log('✅ Tree model loaded');
    
    // Test direct MongoDB insertion
    console.log('1. Testing direct MongoDB insertion...');
    
    const treeData = {
      user_id: new mongoose.Types.ObjectId('69dc897a9a2edb782a44ac29'), // Admin ID
      species: 'Oak',
      location: 'Test Location',
      height: 2.0,
      health_status: 'healthy',
      notes: 'Debug test tree',
      status: 'verified',
      estimated_co2_offset: 28,
      created_at: new Date(),
      updated_at: new Date()
    };
    
    console.log('   Tree data:', JSON.stringify(treeData, null, 2));
    
    try {
      const result = await Tree.create(treeData);
      console.log('   ✅ Tree created successfully!');
      console.log('   Tree ID:', result._id);
      console.log('   Species:', result.species);
    } catch (error) {
      console.log('   ❌ Direct MongoDB error:', error.message);
      console.log('   Error details:', error);
    }
    
    // Test insertOne function
    console.log('\n2. Testing insertOne function...');
    const { insertOne } = require('./db/mongodb-utils');
    
    try {
      const result = await insertOne(Tree, treeData);
      console.log('   ✅ insertOne worked!');
      console.log('   Result:', result);
    } catch (error) {
      console.log('   ❌ insertOne error:', error.message);
      console.log('   Error details:', error);
    }
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Debug failed:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  }
}

debugTree();

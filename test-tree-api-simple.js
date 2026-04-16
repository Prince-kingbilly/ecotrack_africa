const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Simple test server
const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/ecotrack_africa')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Tree Schema
const treeSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, required: true },
  species: { type: String, required: true },
  location: { type: String, required: true },
  coordinates: {
    latitude: Number,
    longitude: Number
  },
  planting_date: { type: Date, default: Date.now },
  height: { type: Number, default: 0 },
  health_status: { type: String, default: 'healthy' },
  notes: String,
  status: { type: String, default: 'pending' },
  estimated_co2_offset: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

const Tree = mongoose.model('Tree', treeSchema);

// Test endpoint
app.get('/test', (req, res) => {
  res.json({ message: 'Tree API test server is running!' });
});

// POST /api/trees - Simple tree planting
app.post('/api/trees', async (req, res) => {
  try {
    const { species, location, coordinates, height, health_status, notes } = req.body;
    
    const treeData = {
      user_id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'), // Dummy user ID
      species: species || 'Unknown',
      location: location || 'Unknown Location',
      coordinates: coordinates || null,
      height: height || 0,
      health_status: health_status || 'healthy',
      notes: notes || '',
      status: 'pending',
      estimated_co2_offset: 20, // Default CO2 offset
      created_at: new Date(),
      updated_at: new Date()
    };
    
    const tree = new Tree(treeData);
    await tree.save();
    
    res.status(201).json({
      success: true,
      message: 'Tree planted successfully!',
      tree: tree
    });
  } catch (error) {
    console.error('Tree planting error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/trees - Get all trees
app.get('/api/trees', async (req, res) => {
  try {
    const trees = await Tree.find().sort({ created_at: -1 });
    res.json({
      success: true,
      trees: trees,
      total: trees.length
    });
  } catch (error) {
    console.error('Get trees error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

const PORT = 3003;
app.listen(PORT, () => {
  console.log(`\n=== TREE API TEST SERVER ===`);
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`\nTest endpoints:`);
  console.log(`GET  http://localhost:${PORT}/test`);
  console.log(`POST http://localhost:${PORT}/api/trees`);
  console.log(`GET  http://localhost:${PORT}/api/trees`);
  console.log(`\nTest with:`);
  console.log(`curl -X POST http://localhost:${PORT}/api/trees -H "Content-Type: application/json" -d '{"species":"Test Tree","location":"Test Location"}'`);
  console.log(`\nPress Ctrl+C to stop server\n`);
});

// Test the tree planting
setTimeout(async () => {
  try {
    console.log('\n=== TESTING TREE PLANTING ===');
    
    const testTree = {
      species: 'Test Oak Tree',
      location: 'Test Location, Kigali',
      coordinates: { latitude: -1.9441, longitude: 30.0619 },
      height: 150,
      health_status: 'healthy',
      notes: 'Test tree from simple API'
    };
    
    const response = await fetch(`http://localhost:${PORT}/api/trees`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testTree)
    });
    
    const result = await response.json();
    
    if (result.success) {
      console.log('SUCCESS: Tree planted successfully!');
      console.log('Tree ID:', result.tree._id);
      console.log('Species:', result.tree.species);
      console.log('Location:', result.tree.location);
    } else {
      console.log('FAILED: Tree planting failed');
      console.log('Error:', result.error);
    }
    
    // Test getting trees
    console.log('\n=== TESTING TREE RETRIEVAL ===');
    const getResponse = await fetch(`http://localhost:${PORT}/api/trees`);
    const getResult = await getResponse.json();
    
    if (getResult.success) {
      console.log('SUCCESS: Trees retrieved successfully!');
      console.log('Total trees:', getResult.total);
      getResult.trees.forEach((tree, index) => {
        console.log(`Tree ${index + 1}: ${tree.species} at ${tree.location}`);
      });
    } else {
      console.log('FAILED: Tree retrieval failed');
      console.log('Error:', getResult.error);
    }
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}, 2000);

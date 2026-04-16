console.log('Starting debug server...');

try {
  // Test basic imports
  const express = require('express');
  console.log('Express imported');
  
  const mongoose = require('mongoose');
  console.log('Mongoose imported');
  
  // Test MongoDB connection
  mongoose.connect('mongodb://localhost:27017/ecotrack_africa')
    .then(() => {
      console.log('MongoDB connected successfully');
      
      // Create simple app
      const app = express();
      app.use(express.json());
      
      // Test endpoint
      app.get('/test', (req, res) => {
        res.json({ message: 'Server is working!', mongodb: 'connected' });
      });
      
      // Tree test endpoint
      app.post('/api/trees/test', async (req, res) => {
        try {
          const { species, location } = req.body;
          
          // Simple tree schema
          const treeSchema = new mongoose.Schema({
            species: String,
            location: String,
            created_at: { type: Date, default: Date.now }
          });
          
          const Tree = mongoose.models.Tree || mongoose.model('Tree', treeSchema);
          
          const tree = new Tree({
            species: species || 'Test Tree',
            location: location || 'Test Location'
          });
          
          await tree.save();
          
          res.json({
            success: true,
            message: 'Tree saved to MongoDB!',
            tree: tree
          });
          
        } catch (error) {
          console.error('Tree save error:', error);
          res.status(500).json({
            success: false,
            error: error.message
          });
        }
      });
      
      const PORT = 3004;
      app.listen(PORT, () => {
        console.log(`\n=== DEBUG SERVER RUNNING ===`);
        console.log(`Port: ${PORT}`);
        console.log(`MongoDB: Connected`);
        console.log(`\nTest endpoints:`);
        console.log(`GET  http://localhost:${PORT}/test`);
        console.log(`POST http://localhost:${PORT}/api/trees/test`);
        console.log(`\nTest tree planting:`);
        console.log(`curl -X POST http://localhost:${PORT}/api/trees/test -H "Content-Type: application/json" -d '{"species":"Oak Tree","location":"Kigali"}'`);
      });
      
    })
    .catch(err => {
      console.error('MongoDB connection failed:', err);
      console.log('\n=== TROUBLESHOOTING ===');
      console.log('1. Make sure MongoDB is running');
      console.log('2. Check MongoDB connection string');
      console.log('3. Verify database permissions');
    });
    
} catch (error) {
  console.error('Import error:', error);
  console.log('\n=== DEPENDENCY ISSUES ===');
  console.log('1. Check if all dependencies are installed');
  console.log('2. Run: npm install');
  console.log('3. Verify package.json dependencies');
}

const fs = require('fs');
const axios = require('axios');

const BACKEND_URL = 'http://localhost:3002';
const API_BASE = `${BACKEND_URL}/api`;

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  log('\n' + '='.repeat(60), 'cyan');
  log(`  ${title}`, 'cyan');
  log('='.repeat(60), 'cyan');
}

function logSuccess(message) {
  log(`  SUCCESS: ${message}`, 'green');
}

function logError(message) {
  log(`  ERROR: ${message}`, 'red');
}

function logInfo(message) {
  log(`  INFO: ${message}`, 'blue');
}

async function getFirstUser() {
  try {
    // Try to get a user from the auth endpoint
    const response = await axios.get(`${API_BASE}/users`, {
      headers: { Authorization: `Bearer DUMMY_TOKEN` }
    }).catch(() => null);
    
    // If that fails, try to create a test user
    if (!response || !response.data.success) {
      try {
        const registerResponse = await axios.post(`${API_BASE}/auth/register`, {
          email: 'treeuser@test.com',
          password: 'password123',
          display_name: 'Tree User',
          country: 'Rwanda'
        });
        
        if (registerResponse.data.success) {
          return registerResponse.data.user.id;
        }
      } catch (error) {
        logError('Could not create test user');
        return null;
      }
    }
    
    return response.data.data[0]?._id;
  } catch (error) {
    return null;
  }
}

async function importFromJSON() {
  logSection('Importing Trees from JSON File');
  
  try {
    // Read the JSON file
    const jsonFilePath = './sample-trees-data.json';
    
    if (!fs.existsSync(jsonFilePath)) {
      logError(`JSON file not found: ${jsonFilePath}`);
      return false;
    }
    
    const rawData = fs.readFileSync(jsonFilePath, 'utf8');
    const treesData = JSON.parse(rawData);
    
    logInfo(`Found ${treesData.length} trees in JSON file`);
    
    // Get a valid user ID
    const userId = await getFirstUser();
    if (!userId) {
      logError('No user found. Please create a user first.');
      return false;
    }
    
    logInfo(`Using user ID: ${userId}`);
    
    // Replace placeholder with actual user ID
    const processedData = treesData.map(tree => ({
      ...tree,
      user_id: userId
    }));
    
    // Insert trees one by one
    let successCount = 0;
    let errorCount = 0;
    
    for (const treeData of processedData) {
      try {
        const response = await axios.post(`${API_BASE}/trees/plant`, treeData, {
          headers: { Authorization: `Bearer DUMMY_TOKEN` }
        });
        
        if (response.data.success) {
          successCount++;
          logInfo(`  Imported: ${treeData.species} at ${treeData.location}`);
        } else {
          errorCount++;
          logError(`  Failed: ${treeData.species} - ${response.data.error}`);
        }
      } catch (error) {
        errorCount++;
        logError(`  Failed: ${treeData.species} - ${error.message}`);
      }
    }
    
    logSection('Import Results');
    logSuccess(`Successfully imported: ${successCount} trees`);
    if (errorCount > 0) {
      logError(`Failed to import: ${errorCount} trees`);
    }
    
    return successCount > 0;
    
  } catch (error) {
    logError(`Import failed: ${error.message}`);
    return false;
  }
}

async function importDirectly() {
  logSection('Direct Database Import');
  
  try {
    // This would require direct MongoDB connection
    // For now, we'll use the API method
    logInfo('Using API import method...');
    return await importFromJSON();
  } catch (error) {
    logError(`Direct import failed: ${error.message}`);
    return false;
  }
}

// MongoDB Compass/Shell Import Instructions
function showImportInstructions() {
  logSection('Manual Import Instructions');
  
  log('\n1. Using MongoDB Compass:', 'yellow');
  log('   - Open MongoDB Compass', 'blue');
  log('   - Connect to your database', 'blue');
  log('   - Go to "ecotrack_africa" database', 'blue');
  log('   - Select "trees" collection', 'blue');
  log('   - Click "Add Data" > "Import File"', 'blue');
  log('   - Select "sample-trees-data.json"', 'blue');
  log('   - Update user_id field with actual user ID', 'blue');
  
  log('\n2. Using MongoDB Shell:', 'yellow');
  log('   ```bash', 'blue');
  log('   mongo ecotrack_africa', 'blue');
  log('   ```', 'blue');
  log('   Then run:', 'blue');
  log('   ```javascript', 'blue');
  log('   // Load the JSON file (you need to update user_id first)', 'blue');
  log('   const trees = require("./sample-trees-data.json");', 'blue');
  log('   ', 'blue');
  log('   // Insert each tree', 'blue');
  log('   trees.forEach(tree => {', 'blue');
  log('     db.trees.insertOne({', 'blue');
  log('       ...tree,', 'blue');
  log('       user_id: ObjectId("YOUR_ACTUAL_USER_ID")', 'blue');
  log('     });', 'blue');
  log('   });', 'blue');
  log('   ```', 'blue');
  
  log('\n3. Using Python/Node.js:', 'yellow');
  log('   ```bash', 'blue');
  log('   node import-trees-data.js', 'blue');
  log('   ```', 'blue');
}

// Main function
async function main() {
  const command = process.argv[2];
  
  log('\n' + '='.repeat(80), 'bright');
  log('  TREE DATA IMPORT TOOL', 'bright');
  log('='.repeat(80), 'bright');
  
  switch (command) {
    case 'json':
      await importFromJSON();
      break;
      
    case 'direct':
      await importDirectly();
      break;
      
    case 'instructions':
      showImportInstructions();
      break;
      
    default:
      log('\nUsage:', 'yellow');
      log('  node import-trees-data.js <command>', 'yellow');
      log('\nCommands:', 'yellow');
      log('  json         - Import from JSON file using API', 'blue');
      log('  direct       - Direct database import', 'blue');
      log('  instructions - Show manual import instructions', 'blue');
      log('\nExamples:', 'yellow');
      log('  node import-trees-data.js json', 'cyan');
      log('  node import-trees-data.js instructions', 'cyan');
      break;
  }
  
  log('\n' + '='.repeat(80), 'bright');
  log('  COMPLETE', 'bright');
  log('='.repeat(80), 'bright');
}

// Check if backend is running
async function checkBackend() {
  try {
    const response = await axios.get(`${BACKEND_URL}/health`);
    if (!response.data.healthy) {
      logError('Backend is not healthy. Please start the backend server first.');
      process.exit(1);
    }
    return true;
  } catch (error) {
    logError('Cannot connect to backend. Please ensure the backend server is running on localhost:3002');
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  checkBackend().then(() => {
    main().catch(error => {
      logError(`Script failed: ${error.message}`);
      process.exit(1);
    });
  });
}

module.exports = {
  importFromJSON,
  importDirectly,
  showImportInstructions
};

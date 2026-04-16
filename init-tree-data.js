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

async function checkDataStatus() {
  logSection('Checking Current Data Status');
  try {
    const response = await axios.get(`${API_BASE}/trees-init/check-data`);
    
    if (response.data.success) {
      logInfo(`Users in database: ${response.data.user_count}`);
      logInfo(`Trees in database: ${response.data.tree_count}`);
      
      if (response.data.has_trees) {
        logSuccess('Tree data already exists in database!');
        logInfo(response.data.message);
        return true;
      } else {
        logError('No tree data found in database');
        logInfo('You can initialize sample data using the command below');
        return false;
      }
    } else {
      logError('Failed to check data status');
      return false;
    }
  } catch (error) {
    logError(`Check data status failed: ${error.message}`);
    return false;
  }
}

async function initializeSampleData() {
  logSection('Initializing Sample Tree Data');
  try {
    const response = await axios.post(`${API_BASE}/trees-init/init-sample-data`);
    
    if (response.data.success) {
      logSuccess('Sample tree data initialized successfully!');
      logInfo(`Inserted ${response.data.inserted_count} trees`);
      
      log('\nSample Trees Added:');
      response.data.trees.forEach((tree, index) => {
        log(`  ${index + 1}. ${tree.species} at ${tree.location} (${tree.height}cm, ${tree.health_status})`, 'blue');
      });
      
      return true;
    } else {
      logError('Failed to initialize sample data');
      if (response.data.error) {
        logError(`Error: ${response.data.error}`);
      }
      return false;
    }
  } catch (error) {
    logError(`Initialize sample data failed: ${error.message}`);
    if (error.response?.data) {
      logError(`Response: ${JSON.stringify(error.response.data)}`);
    }
    return false;
  }
}

async function clearAllData() {
  logSection('Clearing All Tree Data');
  try {
    const response = await axios.delete(`${API_BASE}/trees-init/clear-all`);
    
    if (response.data.success) {
      logSuccess('All tree data cleared successfully!');
      logInfo(`Deleted ${response.data.deleted_count} trees`);
      return true;
    } else {
      logError('Failed to clear tree data');
      return false;
    }
  } catch (error) {
    logError(`Clear data failed: ${error.message}`);
    return false;
  }
}

// Main function
async function main() {
  const command = process.argv[2];
  
  log('\n' + '='.repeat(80), 'bright');
  log('  TREE DATA INITIALIZATION TOOL', 'bright');
  log('='.repeat(80), 'bright');
  
  switch (command) {
    case 'check':
      await checkDataStatus();
      break;
      
    case 'init':
      await initializeSampleData();
      break;
      
    case 'clear':
      const confirm = require('inquirer').createInterface({
        input: process.stdin,
        output: process.stdout
      });
      
      confirm.question('Are you sure you want to clear ALL tree data? (yes/no): ', async (answer) => {
        if (answer.toLowerCase() === 'yes') {
          await clearAllData();
        } else {
          log('Operation cancelled.', 'yellow');
        }
        confirm.close();
      });
      break;
      
    default:
      log('\nUsage:', 'yellow');
      log('  node init-tree-data.js <command>', 'yellow');
      log('\nCommands:', 'yellow');
      log('  check   - Check current data status', 'blue');
      log('  init    - Initialize sample tree data', 'blue');
      log('  clear   - Clear all tree data (requires confirmation)', 'blue');
      log('\nExamples:', 'yellow');
      log('  node init-tree-data.js check', 'cyan');
      log('  node init-tree-data.js init', 'cyan');
      log('  node init-tree-data.js clear', 'cyan');
      break;
  }
  
  log('\n' + '='.repeat(80), 'bright');
  log('  COMPLETE', 'bright');
  log('='.repeat(80), 'bright');
}

// Check if backend is running before proceeding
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
  checkDataStatus,
  initializeSampleData,
  clearAllData
};

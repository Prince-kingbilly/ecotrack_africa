const axios = require('axios');

const BACKEND_URL = 'http://localhost:3002';
const API_BASE = `${BACKEND_URL}/api`;

// Test data for tree planting
const testTreeData = {
  species: "Test Oak Tree",
  location: "Test Location, Kigali",
  coordinates: {
    latitude: -1.9441,
    longitude: 30.0619
  },
  planting_date: new Date().toISOString(),
  height: 150,
  health_status: "healthy",
  notes: "Test tree from form submission"
};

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

async function testTreeForm() {
  logSection('Testing Tree Planting Form API');
  
  try {
    // First, create a test user and get token
    logInfo('Creating test user...');
    const registerResponse = await axios.post(`${API_BASE}/auth/register`, {
      email: 'formtest@test.com',
      password: 'password123',
      display_name: 'Form Test User',
      country: 'Rwanda'
    });
    
    if (!registerResponse.data.success) {
      logError('Failed to create test user');
      return false;
    }
    
    // Login to get token
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'formtest@test.com',
      password: 'password123'
    });
    
    if (!loginResponse.data.success) {
      logError('Failed to login test user');
      return false;
    }
    
    const token = loginResponse.data.token;
    logSuccess('Test user authenticated successfully');
    
    // Test tree planting endpoint
    logInfo('Testing tree planting endpoint...');
    const treeResponse = await axios.post(`${API_BASE}/trees`, testTreeData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (treeResponse.data.success) {
      logSuccess('Tree planting API working correctly!');
      logInfo(`Tree ID: ${treeResponse.data.tree.id}`);
      logInfo(`Species: ${treeResponse.data.tree.species}`);
      logInfo(`Location: ${treeResponse.data.tree.location}`);
      logInfo(`CO2 Offset: ${treeResponse.data.tree.estimated_co2_offset} kg`);
      
      // Test retrieving the tree
      logInfo('Testing tree retrieval...');
      const getResponse = await axios.get(`${API_BASE}/trees`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (getResponse.data.success && getResponse.data.data.length > 0) {
        logSuccess('Tree retrieval working correctly!');
        logInfo(`Found ${getResponse.data.data.length} trees`);
        return true;
      } else {
        logError('Tree retrieval failed');
        return false;
      }
    } else {
      logError('Tree planting failed');
      logError(`Response: ${JSON.stringify(treeResponse.data)}`);
      return false;
    }
    
  } catch (error) {
    logError(`Test failed: ${error.message}`);
    if (error.response?.data) {
      logError(`Response: ${JSON.stringify(error.response.data)}`);
    }
    return false;
  }
}

async function main() {
  log('\n' + '='.repeat(80), 'bright');
  log('  TREE PLANTING FORM API TEST', 'bright');
  log('='.repeat(80), 'bright');
  
  const success = await testTreeForm();
  
  logSection('Results');
  if (success) {
    logSuccess('Tree planting form is working correctly!');
    logInfo('Your frontend form should now be able to save trees to MongoDB.');
  } else {
    logError('Tree planting form has issues that need to be fixed.');
  }
  
  log('\n' + '='.repeat(80), 'bright');
  log('  TEST COMPLETE', 'bright');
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
      logError(`Test failed: ${error.message}`);
      process.exit(1);
    });
  });
}

module.exports = { testTreeForm };

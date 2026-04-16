const axios = require('axios');

// Configuration
const BACKEND_URL = 'http://localhost:3002';
const API_BASE = `${BACKEND_URL}/api`;

// Test data
const testUser = {
  email: 'treeplanter@test.com',
  password: 'password123'
};

let authToken = '';
let testTreeId = '';
let testGroupId = '';
let testChallengeId = '';

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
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

// Test functions
async function testBackendHealth() {
  logSection('Testing Backend Health');
  try {
    const response = await axios.get(`${BACKEND_URL}/health`);
    if (response.data.healthy) {
      logSuccess('Backend is healthy and connected to MongoDB');
      logInfo(`DB State: ${response.data.state}`);
      return true;
    } else {
      logError('Backend is not healthy');
      return false;
    }
  } catch (error) {
    logError(`Backend health check failed: ${error.message}`);
    return false;
  }
}

async function authenticateUser() {
  logSection('User Authentication');
  try {
    // Try to login
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, testUser);
    
    if (loginResponse.data.success) {
      authToken = loginResponse.data.token;
      logSuccess('User authenticated successfully');
      logInfo(`User ID: ${loginResponse.data.user.id}`);
      return true;
    } else {
      logError('Login failed');
      return false;
    }
  } catch (error) {
    logError(`Authentication failed: ${error.message}`);
    
    // Try to register user first
    try {
      logInfo('Attempting to register user...');
      const registerResponse = await axios.post(`${API_BASE}/auth/register`, {
        ...testUser,
        display_name: 'Tree Planter',
        country: 'Rwanda'
      });
      
      if (registerResponse.data.success) {
        logSuccess('User registered successfully');
        // Now try to login
        const loginResponse = await axios.post(`${API_BASE}/auth/login`, testUser);
        authToken = loginResponse.data.token;
        logSuccess('User authenticated after registration');
        return true;
      }
    } catch (registerError) {
      logError(`Registration failed: ${registerError.message}`);
    }
    
    return false;
  }
}

async function testTreeRecording() {
  logSection('Testing Tree Recording');
  try {
    const treeData = {
      species: 'Oak Tree',
      location: 'Community Garden, Kigali',
      coordinates: {
        latitude: -1.9441,
        longitude: 30.0619
      },
      planting_date: new Date().toISOString(),
      height: 150,
      health_status: 'Healthy',
      notes: 'Healthy young oak tree with good sunlight exposure'
    };

    const response = await axios.post(`${API_BASE}/trees/plant`, treeData, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success) {
      testTreeId = response.data.tree.id;
      logSuccess('Tree recorded successfully');
      logInfo(`Tree ID: ${testTreeId}`);
      logInfo(`Species: ${response.data.tree.species}`);
      logInfo(`CO2 Offset: ${response.data.tree.estimated_co2_offset} kg`);
      return true;
    } else {
      logError('Tree recording failed');
      return false;
    }
  } catch (error) {
    logError(`Tree recording failed: ${error.message}`);
    if (error.response?.data) {
      logError(`Response: ${JSON.stringify(error.response.data)}`);
    }
    return false;
  }
}

async function testTreeRetrieval() {
  logSection('Testing Tree Retrieval');
  try {
    const response = await axios.get(`${API_BASE}/trees`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success && response.data.data.length > 0) {
      logSuccess('Trees retrieved successfully');
      logInfo(`Total trees: ${response.data.data.length}`);
      logInfo(`First tree: ${response.data.data[0].species}`);
      return true;
    } else {
      logError('No trees found or retrieval failed');
      return false;
    }
  } catch (error) {
    logError(`Tree retrieval failed: ${error.message}`);
    return false;
  }
}

async function testTreeStatistics() {
  logSection('Testing Tree Statistics');
  try {
    const response = await axios.get(`${API_BASE}/trees/total`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success) {
      logSuccess('Tree statistics retrieved successfully');
      logInfo(`Total trees: ${response.data.total}`);
      logInfo(`Average height: ${response.data.stats.avg_height} cm`);
      logInfo(`Total CO2 offset: ${response.data.stats.total_co2_offset} kg`);
      return true;
    } else {
      logError('Tree statistics retrieval failed');
      return false;
    }
  } catch (error) {
    logError(`Tree statistics failed: ${error.message}`);
    return false;
  }
}

async function testTreeUpdate() {
  logSection('Testing Tree Update');
  try {
    const updateData = {
      height: 160,
      health_status: 'Healthy',
      notes: 'Tree has grown 10cm in the past month'
    };

    const response = await axios.patch(`${API_BASE}/trees/${testTreeId}/update`, updateData, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success) {
      logSuccess('Tree updated successfully');
      logInfo(`Updated height: ${updateData.height} cm`);
      return true;
    } else {
      logError('Tree update failed');
      return false;
    }
  } catch (error) {
    logError(`Tree update failed: ${error.message}`);
    return false;
  }
}

async function testCareReminders() {
  logSection('Testing Care Reminders');
  try {
    const response = await axios.get(`${API_BASE}/trees/reminders`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success) {
      logSuccess('Care reminders retrieved successfully');
      logInfo(`Total reminders: ${response.data.total}`);
      logInfo(`Overdue: ${response.data.overdue}`);
      
      if (response.data.reminders.length > 0) {
        const reminder = response.data.reminders[0];
        logInfo(`First reminder: ${reminder.tree_species} - ${reminder.priority} priority`);
      }
      return true;
    } else {
      logError('Care reminders retrieval failed');
      return false;
    }
  } catch (error) {
    logError(`Care reminders failed: ${error.message}`);
    return false;
  }
}

async function testTreeCare() {
  logSection('Testing Tree Care');
  try {
    const careData = {
      care_type: 'watering',
      notes: 'Watered the tree with 2 liters of water'
    };

    const response = await axios.post(`${API_BASE}/trees/${testTreeId}/care`, careData, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success) {
      logSuccess('Tree care recorded successfully');
      logInfo(`Care type: ${careData.care_type}`);
      return true;
    } else {
      logError('Tree care recording failed');
      return false;
    }
  } catch (error) {
    logError(`Tree care failed: ${error.message}`);
    return false;
  }
}

async function testGroups() {
  logSection('Testing Tree Groups');
  try {
    // Create a group
    const groupData = {
      name: 'Test Tree Planters',
      description: 'A group for testing tree planting activities',
      location: 'Kigali, Rwanda',
      is_private: false
    };

    const createResponse = await axios.post(`${API_BASE}/trees/groups`, groupData, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (createResponse.data.success) {
      testGroupId = createResponse.data.group.id;
      logSuccess('Group created successfully');
      logInfo(`Group ID: ${testGroupId}`);
    }

    // Get groups
    const response = await axios.get(`${API_BASE}/trees/groups`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success) {
      logSuccess('Groups retrieved successfully');
      logInfo(`Total groups: ${response.data.total}`);
      
      if (response.data.groups.length > 0) {
        const group = response.data.groups[0];
        logInfo(`First group: ${group.name} (${group.member_count} members)`);
      }
      return true;
    } else {
      logError('Groups retrieval failed');
      return false;
    }
  } catch (error) {
    logError(`Groups test failed: ${error.message}`);
    return false;
  }
}

async function testChallenges() {
  logSection('Testing Tree Challenges');
  try {
    // Create a challenge
    const challengeData = {
      title: 'Spring Planting Challenge',
      description: 'Plant 10 trees this spring and make a difference!',
      target_trees: 10,
      start_date: new Date().toISOString(),
      end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
      challenge_type: 'individual',
      rewards: 'Green Guardian Badge'
    };

    const createResponse = await axios.post(`${API_BASE}/trees/challenges`, challengeData, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (createResponse.data.success) {
      testChallengeId = createResponse.data.challenge.id;
      logSuccess('Challenge created successfully');
      logInfo(`Challenge ID: ${testChallengeId}`);
    }

    // Get challenges
    const response = await axios.get(`${API_BASE}/trees/challenges`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success) {
      logSuccess('Challenges retrieved successfully');
      logInfo(`Total challenges: ${response.data.total}`);
      
      if (response.data.challenges.length > 0) {
        const challenge = response.data.challenges[0];
        logInfo(`First challenge: ${challenge.title} (${challenge.participant_count} participants)`);
      }
      return true;
    } else {
      logError('Challenges retrieval failed');
      return false;
    }
  } catch (error) {
    logError(`Challenges test failed: ${error.message}`);
    return false;
  }
}

async function testLeaderboard() {
  logSection('Testing Leaderboard');
  try {
    const response = await axios.get(`${API_BASE}/trees/leaderboard`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success) {
      logSuccess('Leaderboard retrieved successfully');
      logInfo(`Total entries: ${response.data.total}`);
      
      if (response.data.leaderboard.length > 0) {
        const topEntry = response.data.leaderboard[0];
        logInfo(`Top planter: ${topEntry.display_name} (${topEntry.trees_planted} trees)`);
      }
      return true;
    } else {
      logError('Leaderboard retrieval failed');
      return false;
    }
  } catch (error) {
    logError(`Leaderboard test failed: ${error.message}`);
    return false;
  }
}

async function testImpact() {
  logSection('Testing Environmental Impact');
  try {
    const response = await axios.get(`${API_BASE}/trees/impact`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success) {
      logSuccess('Impact statistics retrieved successfully');
      const impact = response.data.impact;
      logInfo(`Total trees: ${impact.total_trees}`);
      logInfo(`CO2 absorbed: ${impact.co2_absorbed_kg} kg/year`);
      logInfo(`Oxygen produced: ${impact.oxygen_produced_kg} kg/year`);
      logInfo(`Area covered: ${impact.area_covered_hectares} hectares`);
      logInfo(`Biodiversity score: ${impact.biodiversity_score}`);
      return true;
    } else {
      logError('Impact statistics retrieval failed');
      return false;
    }
  } catch (error) {
    logError(`Impact test failed: ${error.message}`);
    return false;
  }
}

// Main test runner
async function runTests() {
  log('\n' + '='.repeat(80), 'bright');
  log('  TREE PLANTING SYSTEM INTEGRATION TEST', 'bright');
  log('='.repeat(80), 'bright');

  const tests = [
    { name: 'Backend Health', fn: testBackendHealth },
    { name: 'User Authentication', fn: authenticateUser },
    { name: 'Tree Recording', fn: testTreeRecording },
    { name: 'Tree Retrieval', fn: testTreeRetrieval },
    { name: 'Tree Statistics', fn: testTreeStatistics },
    { name: 'Tree Update', fn: testTreeUpdate },
    { name: 'Care Reminders', fn: testCareReminders },
    { name: 'Tree Care', fn: testTreeCare },
    { name: 'Groups', fn: testGroups },
    { name: 'Challenges', fn: testChallenges },
    { name: 'Leaderboard', fn: testLeaderboard },
    { name: 'Environmental Impact', fn: testImpact }
  ];

  let passedTests = 0;
  let totalTests = tests.length;

  for (const test of tests) {
    try {
      const result = await test.fn();
      if (result) {
        passedTests++;
      }
    } catch (error) {
      logError(`Test "${test.name}" threw an exception: ${error.message}`);
    }
    
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  // Final results
  logSection('Test Results');
  log(`Passed: ${passedTests}/${totalTests} tests`, passedTests === totalTests ? 'green' : 'yellow');
  
  if (passedTests === totalTests) {
    logSuccess('All tests passed! Tree planting system is working correctly.');
  } else {
    logError(`${totalTests - passedTests} tests failed. Please check the system.`);
  }

  log('\n' + '='.repeat(80), 'bright');
  log('  TEST COMPLETE', 'bright');
  log('='.repeat(80), 'bright');
}

// Run the tests
if (require.main === module) {
  runTests().catch(error => {
    logError(`Test runner failed: ${error.message}`);
    process.exit(1);
  });
}

module.exports = {
  runTests,
  testBackendHealth,
  authenticateUser,
  testTreeRecording,
  testTreeRetrieval,
  testTreeStatistics,
  testTreeUpdate,
  testCareReminders,
  testTreeCare,
  testGroups,
  testChallenges,
  testLeaderboard,
  testImpact
};

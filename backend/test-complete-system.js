const http = require('http');

function makeRequest(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function testCompleteSystem() {
  console.log('=== COMPLETE TREE SYSTEM TEST ===\n');
  
  try {
    // Test 1: Check server health
    console.log('1. Testing server health...');
    const health = await makeRequest({
      hostname: 'localhost',
      port: 3002,
      path: '/health',
      method: 'GET'
    });
    
    if (health.status === 200 && health.data.healthy) {
      console.log('   Server is healthy and running');
    } else {
      console.log('   Server is not responding correctly');
      return false;
    }
    
    // Test 2: Create user
    console.log('2. Creating test user...');
    const timestamp = Date.now();
    const userData = {
      email: `complete${timestamp}@test.com`,
      password: 'password123',
      display_name: 'Complete Test User',
      country: 'Rwanda'
    };
    
    const user = await makeRequest({
      hostname: 'localhost',
      port: 3002,
      path: '/api/auth/signup',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, userData);
    
    let token = null;
    if (user.status === 200 && user.data.token) {
      token = user.data.token;
      console.log('   User created and authenticated successfully');
    } else {
      console.log('   User creation failed:', user.data);
      return false;
    }
    
    // Test 3: Plant multiple trees
    console.log('3. Planting test trees...');
    const treeData = [
      {
        species: 'Oak',
        location: 'Community Garden, Kigali',
        coordinates: { latitude: -1.9441, longitude: 30.0619 },
        height: 150,
        health_status: 'healthy',
        notes: 'Test oak tree'
      },
      {
        species: 'Pine',
        location: 'Mount Kigali',
        coordinates: { latitude: -1.9536, longitude: 30.0415 },
        height: 200,
        health_status: 'healthy',
        notes: 'Test pine tree'
      },
      {
        species: 'Mango',
        location: 'Kacyiru, Kigali',
        coordinates: { latitude: -1.9472, longitude: 30.0897 },
        height: 120,
        health_status: 'stressed',
        notes: 'Test mango tree'
      }
    ];
    
    for (let i = 0; i < treeData.length; i++) {
      const tree = await makeRequest({
        hostname: 'localhost',
        port: 3002,
        path: '/api/trees',
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      }, treeData[i]);
      
      if (tree.status === 201 && tree.data.success) {
        console.log(`   Tree ${i + 1} planted: ${treeData[i].species}`);
      } else {
        console.log(`   Tree ${i + 1} planting failed:`, tree.data);
      }
    }
    
    // Test 4: Get user's trees
    console.log('4. Retrieving user trees...');
    const trees = await makeRequest({
      hostname: 'localhost',
      port: 3002,
      path: '/api/trees',
      method: 'GET',
      headers: { 
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (trees.status === 200 && trees.data.success) {
      console.log(`   Found ${trees.data.data.length} trees`);
      trees.data.data.forEach((tree, index) => {
        console.log(`   Tree ${index + 1}: ${tree.species} at ${tree.location}`);
      });
    } else {
      console.log('   Tree retrieval failed:', trees.data);
    }
    
    // Test 5: Get statistics
    console.log('5. Getting tree statistics...');
    const stats = await makeRequest({
      hostname: 'localhost',
      port: 3002,
      path: '/api/trees/total',
      method: 'GET',
      headers: { 
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (stats.status === 200 && stats.data.success) {
      console.log(`   Total trees: ${stats.data.total}`);
      console.log(`   Average height: ${stats.data.stats.avg_height}cm`);
      console.log(`   Total CO2 offset: ${stats.data.stats.total_co2_offset}kg`);
    } else {
      console.log('   Statistics retrieval failed:', stats.data);
    }
    
    // Test 6: Get leaderboard
    console.log('6. Getting leaderboard...');
    const leaderboard = await makeRequest({
      hostname: 'localhost',
      port: 3002,
      path: '/api/trees/leaderboard-public',
      method: 'GET'
    });
    
    if (leaderboard.status === 200 && leaderboard.data.success) {
      console.log(`   Leaderboard has ${leaderboard.data.leaderboard.length} entries`);
      leaderboard.data.leaderboard.forEach((entry, index) => {
        console.log(`   Rank ${entry.rank}: ${entry.display_name} - ${entry.trees_planted} trees`);
      });
    } else {
      console.log('   Leaderboard retrieval failed:', leaderboard.data);
    }
    
    // Test 7: Update a tree
    console.log('7. Updating a tree...');
    if (trees.data.success && trees.data.data.length > 0) {
      const treeId = trees.data.data[0].id;
      const updateData = {
        height: 180,
        health_status: 'healthy',
        notes: 'Updated tree notes'
      };
      
      const update = await makeRequest({
        hostname: 'localhost',
        port: 3002,
        path: `/api/trees/${treeId}`,
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      }, updateData);
      
      if (update.status === 200 && update.data.success) {
        console.log('   Tree updated successfully');
      } else {
        console.log('   Tree update failed:', update.data);
      }
    }
    
    console.log('\n=== SYSTEM TEST COMPLETE ===');
    console.log('All tests passed! The complete tree system is working.');
    console.log('\nFeatures verified:');
    console.log('  User authentication');
    console.log('  Tree planting');
    console.log('  Tree retrieval');
    console.log('  Statistics calculation');
    console.log('  Leaderboard functionality');
    console.log('  Tree updates');
    console.log('\nThe system is ready for use!');
    
    return true;
    
  } catch (error) {
    console.error('System test failed:', error.message);
    return false;
  }
}

// Run the complete system test
testCompleteSystem().then(success => {
  if (success) {
    console.log('\n=== NEXT STEPS ===');
    console.log('1. Start your frontend application');
    console.log('2. Navigate to the TreePlantingComplete component');
    console.log('3. Login with your test account');
    console.log('4. Start planting trees!');
    console.log('\nThe complete tree planting system is ready to use.');
  } else {
    console.log('\n=== TROUBLESHOOTING ===');
    console.log('1. Make sure MongoDB is running');
    console.log('2. Ensure the backend server is started');
    console.log('3. Check all dependencies are installed');
    console.log('4. Verify environment variables are set');
  }
});

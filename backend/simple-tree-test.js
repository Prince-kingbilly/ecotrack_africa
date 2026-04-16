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

async function testTreeAPI() {
  try {
    console.log('=== TESTING TREE API ===\n');
    
    // Test 1: Check server health
    console.log('1. Checking server health...');
    const health = await makeRequest({
      hostname: 'localhost',
      port: 3002,
      path: '/health',
      method: 'GET'
    });
    
    console.log(`   Status: ${health.status}`);
    if (health.data.healthy) {
      console.log('   Server is healthy');
    } else {
      console.log('   Server is not healthy');
      return false;
    }
    
    // Test 2: Create user
    console.log('2. Creating test user...');
    const timestamp = Date.now();
    const userData = {
      email: `treesimple${timestamp}@test.com`,
      password: 'password123',
      display_name: 'Tree Simple Test',
      country: 'Rwanda'
    };
    
    const user = await makeRequest({
      hostname: 'localhost',
      port: 3002,
      path: '/api/auth/signup',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, userData);
    
    console.log(`   Status: ${user.status}`);
    let token = null;
    if (user.status === 200 && user.data.token) {
      token = user.data.token;
      console.log('   User created and logged in successfully');
    } else {
      console.log('   User creation response:', user.data);
      return false;
    }
    
    // Test 4: Plant tree
    console.log('4. Planting a tree...');
    const treeData = {
      species: 'Test Oak Tree',
      location: 'Test Location, Kigali',
      coordinates: {
        latitude: -1.9441,
        longitude: 30.0619
      },
      height: 150,
      health_status: 'healthy',
      notes: 'Test tree from simple API'
    };
    
    const tree = await makeRequest({
      hostname: 'localhost',
      port: 3002,
      path: '/api/trees',
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    }, treeData);
    
    console.log(`   Status: ${tree.status}`);
    if (tree.status === 201 && tree.data.success) {
      console.log('   Tree planted successfully!');
      console.log(`   Tree ID: ${tree.data.tree.id}`);
      console.log(`   Species: ${tree.data.tree.species}`);
      console.log(`   Location: ${tree.data.tree.location}`);
      
      // Test 5: Get trees
      console.log('5. Retrieving trees...');
      const getTrees = await makeRequest({
        hostname: 'localhost',
        port: 3002,
        path: '/api/trees',
        method: 'GET',
        headers: { 
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log(`   Status: ${getTrees.status}`);
      if (getTrees.status === 200 && getTrees.data.success) {
        console.log(`   Found ${getTrees.data.data.length} trees`);
        console.log('   Tree retrieval working!');
        
        console.log('\n=== SUCCESS! TREE PLANTING WORKS ===');
        console.log('The tree planting API is working correctly.');
        console.log('Your frontend form should work if it sends the same data.');
        return true;
      } else {
        console.log('   Tree retrieval failed:', getTrees.data);
      }
    } else {
      console.log('   Tree planting failed:', tree.data);
    }
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
  
  return false;
}

testTreeAPI().then(success => {
  if (success) {
    console.log('\n=== NEXT STEPS ===');
    console.log('If your frontend form still doesn\'t work, check:');
    console.log('1. Frontend is calling http://localhost:3002/api/trees');
    console.log('2. Frontend includes Authorization: Bearer <token> header');
    console.log('3. Frontend sends JSON with these fields:');
    console.log('   - species (string)');
    console.log('   - location (string)');
    console.log('   - coordinates (object with latitude, longitude)');
    console.log('   - height (number)');
    console.log('   - health_status (string)');
    console.log('   - notes (string)');
  } else {
    console.log('\n=== ISSUES FOUND ===');
    console.log('There are backend issues that need to be fixed.');
  }
});

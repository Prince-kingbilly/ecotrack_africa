const http = require('http');

async function testSimpleRoute() {
  console.log('=== Testing Simple Route (No Validation) ===\n');
  
  // Login first
  const loginRes = await makeRequest('/api/auth/login', {
    email: 'admin@ecotrack.com',
    password: 'admin123'
  });
  
  if (loginRes.success) {
    console.log('✅ Got admin token');
    
    // Test tree planting without validation
    console.log('\nTesting tree planting...');
    
    const treeData = {
      species: 'Oak',
      location: 'Test Location',
      coordinates: {
        latitude: -1.9441,
        longitude: 30.0619
      },
      height: 2.0,
      health_status: 'healthy',
      notes: 'Test tree without validation'
    };
    
    const result = await makeRequest('/api/trees', treeData, loginRes.token);
    
    if (result.success) {
      console.log('✅ SUCCESS: Tree planted!');
      console.log('Tree ID:', result.tree.id);
      console.log('Species:', result.tree.species);
      console.log('Location:', result.tree.location);
      
      console.log('\n=== 🎉 TREE PLANTING IS WORKING! ===');
      console.log('The issue was with validation rules');
      
    } else {
      console.log('❌ FAILED:', result.error);
      if (result.errors) {
        console.log('Validation errors:');
        result.errors.forEach(err => {
          console.log(`  - ${err.msg || err.message}: ${err.param || err.path}`);
        });
      }
    }
  } else {
    console.log('❌ Login failed:', loginRes.error);
  }
}

function makeRequest(path, data, token = null) {
  return new Promise((resolve) => {
    const jsonData = JSON.stringify(data);
    
    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(jsonData)
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const req = http.request({
      hostname: 'localhost',
      port: 3002,
      path: path,
      method: 'POST',
      headers: headers
    }, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const response = JSON.parse(responseData);
          resolve({
            success: res.statusCode < 300,
            status: res.statusCode,
            ...response
          });
        } catch (e) {
          resolve({
            success: false,
            status: res.statusCode,
            error: 'Invalid response',
            raw: responseData
          });
        }
      });
    });
    
    req.on('error', (err) => {
      resolve({
        success: false,
        error: err.message
      });
    });
    
    req.write(jsonData);
    req.end();
  });
}

testSimpleRoute();

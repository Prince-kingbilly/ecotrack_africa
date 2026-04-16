const http = require('http');

async function testValidation() {
  console.log('=== Testing Validation ===\n');
  
  // Login first
  const loginRes = await makeRequest('/api/auth/login', {
    email: 'admin@ecotrack.com',
    password: 'admin123'
  });
  
  if (loginRes.success) {
    console.log('✅ Got admin token');
    
    // Test different tree data with detailed error reporting
    const testCases = [
      {
        name: 'Valid minimal tree',
        data: { species: 'Oak' }
      },
      {
        name: 'Valid complete tree',
        data: {
          species: 'Oak',
          location: 'Test Location',
          height: 2.0,
          health_status: 'healthy',
          notes: 'Test tree'
        }
      },
      {
        name: 'Invalid species (too short)',
        data: { species: 'O' }
      },
      {
        name: 'Invalid height (negative)',
        data: { 
          species: 'Oak',
          height: -1 
        }
      }
    ];
    
    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      console.log(`\n${i + 1}. Testing: ${testCase.name}`);
      
      const result = await makeRequest('/api/trees', testCase.data, loginRes.token);
      
      if (result.success) {
        console.log(`   ✅ SUCCESS: Tree planted with ID ${result.tree.id}`);
      } else {
        console.log(`   ❌ FAILED: ${result.error}`);
        if (result.errors) {
          console.log('   Validation errors:');
          result.errors.forEach(err => {
            console.log(`     - ${err.msg || err.message}: ${err.param || err.path || 'unknown'}`);
          });
        }
        if (result.debug) {
          console.log('   Debug info:', result.debug);
        }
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

testValidation();

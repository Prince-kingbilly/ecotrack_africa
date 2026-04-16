const http = require('http');

async function testMinimalTree() {
  console.log('=== Minimal Tree Test ===\n');
  
  // Login first
  console.log('1. Getting admin token...');
  
  const loginPromise = new Promise((resolve, reject) => {
    const loginData = JSON.stringify({
      email: 'admin@ecotrack.com',
      password: 'admin123'
    });
    
    const req = http.request({
      hostname: 'localhost',
      port: 3002,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(loginData)
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          resolve(JSON.parse(data).token);
        } else {
          reject(new Error(`Login failed: ${res.statusCode}`));
        }
      });
    });
    
    req.on('error', reject);
    req.write(loginData);
    req.end();
  });
  
  try {
    const token = await loginPromise;
    console.log('   Got token');
    
    // Try different tree data formats
    const testCases = [
      {
        name: 'Minimal tree',
        data: { species: 'Oak' }
      },
      {
        name: 'Basic tree',
        data: { 
          species: 'Oak',
          location: 'Test'
        }
      },
      {
        name: 'Complete tree',
        data: {
          species: 'Oak',
          location: 'Test Location',
          height: 2.0,
          health_status: 'healthy',
          notes: 'Test tree'
        }
      }
    ];
    
    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      console.log(`\n${i + 2}. Testing ${testCase.name}...`);
      
      const result = await plantTree(token, testCase.data);
      console.log(`   Result: ${result}`);
      
      if (result.includes('SUCCESS')) {
        console.log('\n=== ADMIN CREDENTIALS WORKING ===');
        console.log('Email: admin@ecotrack.com');
        console.log('Password: admin123');
        console.log('\nYou can now use these credentials to login!');
        break;
      }
    }
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

function plantTree(token, treeData) {
  return new Promise((resolve) => {
    const data = JSON.stringify(treeData);
    
    const req = http.request({
      hostname: 'localhost',
      port: 3002,
      path: '/api/trees',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'Content-Length': Buffer.byteLength(data)
      }
    }, (res) => {
      let responseData = '';
      res.on('data', chunk => responseData += chunk);
      res.on('end', () => {
        if (res.statusCode === 201) {
          const response = JSON.parse(responseData);
          resolve(`SUCCESS: Tree planted with ID ${response.tree.id}`);
        } else {
          try {
            const response = JSON.parse(responseData);
            resolve(`FAILED (${res.statusCode}): ${response.error || 'Unknown error'}`);
          } catch (e) {
            resolve(`FAILED (${res.statusCode}): ${responseData}`);
          }
        }
      });
    });
    
    req.on('error', (err) => {
      resolve(`ERROR: ${err.message}`);
    });
    
    req.write(data);
    req.end();
  });
}

testMinimalTree();

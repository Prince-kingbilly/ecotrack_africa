const http = require('http');

async function testAdminLogin() {
  try {
    console.log('=== Testing Admin Login ===\n');
    
    // Admin credentials
    const loginData = {
      email: 'admin@ecotrack.com',
      password: 'admin123'
    };
    
    console.log('1. Testing admin login...');
    console.log('   Email:', loginData.email);
    console.log('   Password:', '***');
    
    // Test login
    const options = {
      hostname: 'localhost',
      port: 3002,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    };
    
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        console.log('\n2. Server Response:');
        console.log('   Status:', res.statusCode);
        try {
          const response = JSON.parse(body);
          if (response.success || response.token) {
            console.log('   ✅ Admin login successful!');
            console.log('   Token:', response.token ? '***TOKEN_RECEIVED***' : 'NO TOKEN');
            console.log('   User:', response.user ? response.user.display_name : 'NO USER');
            
            // Test tree planting with admin token
            if (response.token) {
              testTreePlanting(response.token);
            }
          } else {
            console.log('   ❌ Login failed:', response.error);
          }
        } catch (e) {
          console.log('   ❌ Invalid response:', body);
        }
      });
    });
    
    req.on('error', (error) => {
      console.error('❌ Request failed:', error.message);
    });
    
    req.write(JSON.stringify(loginData));
    req.end();
    
  } catch (error) {
    console.error('❌ Script failed:', error.message);
  }
}

function testTreePlanting(token) {
  console.log('\n=== Testing Tree Planting with Admin Token ===\n');
  
  const treeData = {
    species: 'Oak',
    location: 'Admin Office, Kigali',
    coordinates: { lat: -1.9441, lng: 30.0619 },
    height: 2.0,
    health_status: 'healthy',
    notes: 'Admin test tree'
  };
  
  const options = {
    hostname: 'localhost',
    port: 3002,
    path: '/api/trees',
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  };
  
  const req = http.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
      console.log('3. Tree Planting Response:');
      console.log('   Status:', res.statusCode);
      try {
        const response = JSON.parse(body);
        if (response.success) {
          console.log('   ✅ Tree planted successfully!');
          console.log('   Tree ID:', response.tree.id);
          console.log('   Species:', response.tree.species);
        } else {
          console.log('   ❌ Tree planting failed:', response.error);
        }
      } catch (e) {
        console.log('   ❌ Invalid response:', body);
      }
    });
  });
  
  req.on('error', (error) => {
    console.error('❌ Tree planting request failed:', error.message);
  });
  
  req.write(JSON.stringify(treeData));
  req.end();
}

// Run the admin login test
testAdminLogin();

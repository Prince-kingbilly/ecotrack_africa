const http = require('http');

// Simple test to plant a tree with admin credentials
async function plantTree() {
  console.log('=== Plant Tree Test ===\n');
  
  // Step 1: Login to get token
  console.log('1. Logging in as admin...');
  
  const loginData = JSON.stringify({
    email: 'admin@ecotrack.com',
    password: 'admin123'
  });
  
  const loginOptions = {
    hostname: 'localhost',
    port: 3002,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(loginData)
    }
  };
  
  const loginReq = http.request(loginOptions, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      if (res.statusCode === 200) {
        const response = JSON.parse(data);
        const token = response.token;
        console.log('   Login successful! Got token.');
        
        // Step 2: Plant tree
        console.log('\n2. Planting tree...');
        
        const treeData = JSON.stringify({
          species: 'Oak',
          location: 'Test Location',
          height: 2.0,
          health_status: 'healthy',
          notes: 'Admin test tree'
        });
        
        const treeOptions = {
          hostname: 'localhost',
          port: 3002,
          path: '/api/trees',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'Content-Length': Buffer.byteLength(treeData)
          }
        };
        
        const treeReq = http.request(treeOptions, (treeRes) => {
          let treeData = '';
          
          treeRes.on('data', (chunk) => {
            treeData += chunk;
          });
          
          treeRes.on('end', () => {
            console.log(`   Status: ${treeRes.statusCode}`);
            
            try {
              const treeResponse = JSON.parse(treeData);
              
              if (treeResponse.success) {
                console.log('   Tree planted successfully!');
                console.log(`   Tree ID: ${treeResponse.tree.id}`);
                console.log(`   Species: ${treeResponse.tree.species}`);
                console.log(`   Location: ${treeResponse.tree.location}`);
                
                console.log('\n=== SUCCESS ===');
                console.log('Admin credentials are working correctly!');
                console.log('\nLogin Credentials:');
                console.log('Email: admin@ecotrack.com');
                console.log('Password: admin123');
                
              } else {
                console.log('   Tree planting failed:', treeResponse.error);
                if (treeResponse.errors) {
                  console.log('   Validation errors:', JSON.stringify(treeResponse.errors, null, 2));
                }
              }
            } catch (e) {
              console.log('   Invalid response:', treeData);
            }
          });
        });
        
        treeReq.on('error', (err) => {
          console.error('   Tree request error:', err.message);
        });
        
        treeReq.write(treeData);
        treeReq.end();
        
      } else {
        console.log(`   Login failed with status: ${res.statusCode}`);
        console.log('   Response:', data);
      }
    });
  });
  
  loginReq.on('error', (err) => {
    console.error('   Login request error:', err.message);
  });
  
  loginReq.write(loginData);
  loginReq.end();
}

plantTree();

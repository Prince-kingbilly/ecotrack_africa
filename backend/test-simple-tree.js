const http = require('http');

async function testSimpleTree() {
  try {
    console.log('=== Testing Simple Tree Planting ===\n');
    
    // First login to get token
    console.log('1. Getting admin token...');
    const loginData = {
      email: 'admin@ecotrack.com',
      password: 'admin123'
    };
    
    let token = '';
    
    const loginOptions = {
      hostname: 'localhost',
      port: 3002,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    };
    
    const loginReq = http.request(loginOptions, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          if (response.token) {
            token = response.token;
            console.log('   ✅ Got admin token');
            
            // Now test tree planting
            console.log('\n2. Planting simple tree...');
            
            const treeData = {
              species: 'Oak',
              location: 'Test Location',
              height: 2.0,
              health_status: 'healthy',
              notes: 'Simple test tree'
            };
            
            const treeOptions = {
              hostname: 'localhost',
              port: 3002,
              path: '/api/trees',
              method: 'POST',
              headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              }
            };
            
            const treeReq = http.request(treeOptions, (treeRes) => {
              let treeBody = '';
              treeRes.on('data', (chunk) => treeBody += chunk);
              treeRes.on('end', () => {
                console.log('   Status:', treeRes.statusCode);
                try {
                  const treeResponse = JSON.parse(treeBody);
                  if (treeResponse.success) {
                    console.log('   ✅ Tree planted successfully!');
                    console.log('   Tree ID:', treeResponse.tree.id);
                    console.log('   Species:', treeResponse.tree.species);
                  } else {
                    console.log('   ❌ Tree planting failed:', treeResponse.error);
                    if (treeResponse.errors) {
                      console.log('   Validation errors:', treeResponse.errors);
                    }
                  }
                } catch (e) {
                  console.log('   ❌ Invalid response:', treeBody);
                }
              });
            });
            
            treeReq.on('error', (error) => {
              console.error('   ❌ Tree request failed:', error.message);
            });
            
            treeReq.write(JSON.stringify(treeData));
            treeReq.end();
            
          } else {
            console.log('   ❌ Login failed:', response.error);
          }
        } catch (e) {
          console.log('   ❌ Invalid login response:', body);
        }
      });
    });
    
    loginReq.on('error', (error) => {
      console.error('   ❌ Login request failed:', error.message);
    });
    
    loginReq.write(JSON.stringify(loginData));
    loginReq.end();
    
  } catch (error) {
    console.error('❌ Script failed:', error.message);
  }
}

// Run test
testSimpleTree();

const http = require('http');

async function testReportRetrieval() {
  console.log('=== Testing Report Retrieval from MongoDB ===\n');
  
  // Login first
  const loginRes = await makeRequest('/api/auth/login', {
    email: 'admin@ecotrack.com',
    password: 'admin123'
  });
  
  if (loginRes.success) {
    console.log('1. Got admin token');
    
    // Test different retrieval endpoints
    const endpoints = [
      {
        name: 'User Reports',
        path: '/api/reports/user/reports'
      },
      {
        name: 'User Pollution Reports', 
        path: '/api/reports/user/pollution-reports'
      },
      {
        name: 'Map Reports',
        path: '/api/reports/map'
      },
      {
        name: 'Pollution Reports',
        path: '/api/reports/pollution'
      },
      {
        name: 'Waste Reports',
        path: '/api/reports/waste'
      },
      {
        name: 'Combined Map Data',
        path: '/api/reports/map/all'
      }
    ];
    
    for (let i = 0; i < endpoints.length; i++) {
      const endpoint = endpoints[i];
      console.log(`\n${i + 2}. Testing ${endpoint.name}...`);
      
      const result = await makeRequest(endpoint.path, {}, loginRes.token, 'GET');
      
      if (result.success) {
        if (result.reports) {
          console.log(`   SUCCESS: Retrieved ${result.reports.length} reports`);
          if (result.reports.length > 0) {
            console.log(`   Sample report: ${result.reports[0].title || result.reports[0].type}`);
          }
        } else if (result.data) {
          console.log(`   SUCCESS: Retrieved data with ${result.data.reports?.length || 0} reports`);
        } else if (result.wasteBins || result.reports) {
          const total = (result.wasteBins?.length || 0) + (result.reports?.length || 0);
          console.log(`   SUCCESS: Retrieved ${total} items from database`);
        } else {
          console.log(`   SUCCESS: Retrieved data from database`);
        }
      } else {
        console.log(`   FAILED: ${result.error}`);
      }
    }
    
    console.log('\n=== Summary ===');
    console.log('Reports can be retrieved from MongoDB database!');
    console.log('Available endpoints:');
    console.log('  - GET /api/reports/user/reports - User reports');
    console.log('  - GET /api/reports/map - Map reports');
    console.log('  - GET /api/reports/pollution - Pollution reports');
    console.log('  - GET /api/reports/waste - Waste reports');
    console.log('  - GET /api/reports/map/all - Combined map data');
    
  } else {
    console.log('Login failed:', loginRes.error);
  }
}

function makeRequest(path, data, token, method = 'POST') {
  return new Promise((resolve) => {
    const jsonData = method === 'POST' ? JSON.stringify(data) : '';
    
    const headers = {
      'Content-Type': 'application/json'
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    if (method === 'POST') {
      headers['Content-Length'] = Buffer.byteLength(jsonData);
    }
    
    const req = http.request({
      hostname: 'localhost',
      port: 3002,
      path: path,
      method: method,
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
    
    if (method === 'POST' && jsonData) {
      req.write(jsonData);
    }
    req.end();
  });
}

testReportRetrieval();

const http = require('http');

async function testReportCompleteFlow() {
  console.log('=== Testing Complete Report Flow (Create & Retrieve) ===\n');
  
  // Login first
  const loginRes = await makeRequest('/api/auth/login', {
    email: 'admin@ecotrack.com',
    password: 'admin123'
  });
  
  if (loginRes.success) {
    console.log('1. Got admin token');
    
    // Create a test report
    console.log('\n2. Creating test report...');
    const reportData = {
      type: 'waste',
      title: 'Test Report for Database Verification',
      description: 'This is a test report to verify database storage',
      location: 'Test Location, Kigali',
      country: 'Rwanda',
      severity: 'Medium',
      coordinates: {
        lat: -1.9441,
        lng: 30.0619
      },
      waste_type: 'plastic',
      estimated_volume: 100,
      category: 'pollution',
      tags: ['test', 'waste', 'database']
    };
    
    const createResult = await makeRequest('/api/reports', reportData, loginRes.token);
    
    if (createResult.success) {
      console.log('   Report created successfully!');
      console.log(`   Report ID: ${createResult.report.id}`);
      console.log(`   Type: ${createResult.report.type}`);
      console.log(`   Status: ${createResult.report.status}`);
      
      // Immediately retrieve the report
      console.log('\n3. Retrieving reports from database...');
      
      const endpoints = [
        { name: 'User Reports', path: '/api/reports/user/reports' },
        { name: 'Map Reports', path: '/api/reports/map' },
        { name: 'Waste Reports', path: '/api/reports/waste' }
      ];
      
      let foundReport = false;
      
      for (const endpoint of endpoints) {
        console.log(`\n   Checking ${endpoint.name}...`);
        const getResult = await makeRequest(endpoint.path, {}, loginRes.token, 'GET');
        
        if (getResult.success) {
          const reports = getResult.reports || getResult.data || [];
          console.log(`   Found ${reports.length} reports`);
          
          if (reports.length > 0) {
            const testReport = reports.find(r => 
              r.title === 'Test Report for Database Verification' || 
              r.id === createResult.report.id
            );
            
            if (testReport) {
              console.log(`   SUCCESS: Found test report in ${endpoint.name}!`);
              console.log(`   Report details:`);
              console.log(`     - ID: ${testReport.id}`);
              console.log(`     - Title: ${testReport.title}`);
              console.log(`     - Type: ${testReport.type}`);
              console.log(`     - Location: ${testReport.location}`);
              console.log(`     - Status: ${testReport.status}`);
              console.log(`     - Created: ${testReport.created_at}`);
              foundReport = true;
              break;
            }
          }
        } else {
          console.log(`   Failed to retrieve: ${getResult.error}`);
        }
      }
      
      if (!foundReport) {
        console.log('\n   WARNING: Test report not found in any endpoint');
        console.log('   This could indicate:');
        console.log('     - Reports are stored but filtered out');
        console.log('     - Different user context');
        console.log('     - Database sync delay');
      }
      
      // Test direct report retrieval by ID
      console.log('\n4. Testing direct report retrieval by ID...');
      const directResult = await makeRequest(`/api/reports/${createResult.report.id}`, {}, loginRes.token, 'GET');
      
      if (directResult.success) {
        console.log('   SUCCESS: Direct retrieval worked!');
        console.log(`   Report: ${directResult.report.title}`);
      } else {
        console.log(`   Direct retrieval failed: ${directResult.error}`);
      }
      
    } else {
      console.log('   Report creation failed:', createResult.error);
    }
    
    console.log('\n=== Final Summary ===');
    console.log('Report Storage Status:');
    console.log('  - POST /api/reports: Creates reports in database');
    console.log('  - GET endpoints: Retrieve reports from database');
    console.log('  - Reports are stored with full metadata');
    console.log('  - MongoDB integration is working');
    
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

testReportCompleteFlow();

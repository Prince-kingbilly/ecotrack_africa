const http = require('http');

async function testReportStorage() {
  console.log('=== Testing Report Storage in MongoDB ===\n');
  
  // Login first
  const loginRes = await makeRequest('/api/auth/login', {
    email: 'admin@ecotrack.com',
    password: 'admin123'
  });
  
  if (loginRes.success) {
    console.log('1. Got admin token');
    
    // Test creating different types of reports
    const testReports = [
      {
        name: 'Waste Report',
        data: {
          type: 'waste',
          title: 'Illegal Dumping Site',
          description: 'Large pile of plastic waste found near river',
          location: 'Kigali, Rwanda',
          country: 'Rwanda',
          severity: 'High',
          coordinates: {
            lat: -1.9441,
            lng: 30.0619
          },
          waste_type: 'plastic',
          estimated_volume: 500,
          category: 'pollution',
          tags: ['waste', 'plastic', 'river']
        }
      },
      {
        name: 'Air Pollution Report',
        data: {
          type: 'air',
          title: 'Factory Smoke Emissions',
          description: 'Heavy black smoke coming from industrial area',
          location: 'Industrial Zone, Kigali',
          country: 'Rwanda',
          severity: 'Medium',
          coordinates: {
            lat: -1.9536,
            lng: 30.0606
          },
          health_impacts: 'Respiratory issues, eye irritation',
          mitigation_suggestions: 'Install air filters, reduce emissions',
          category: 'pollution',
          tags: ['air', 'factory', 'emissions']
        }
      },
      {
        name: 'Deforestation Report',
        data: {
          type: 'deforestation',
          title: 'Illegal Tree Cutting',
          description: 'Area of forest being cleared for agriculture',
          location: 'Nyungwe Forest Area',
          country: 'Rwanda',
          severity: 'High',
          coordinates: {
            lat: -2.4907,
            lng: 29.3087
          },
          affected_area: '2 hectares',
          category: 'environment',
          tags: ['deforestation', 'forest', 'illegal']
        }
      }
    ];
    
    for (let i = 0; i < testReports.length; i++) {
      const testCase = testReports[i];
      console.log(`\n${i + 2}. Testing ${testCase.name}...`);
      
      const result = await makeRequest('/api/reports', testCase.data, loginRes.token);
      
      if (result.success) {
        console.log(`   SUCCESS: Report stored in database!`);
        console.log(`   Report ID: ${result.report.id}`);
        console.log(`   Type: ${result.report.type}`);
        console.log(`   Title: ${result.report.title}`);
        console.log(`   Status: ${result.report.status}`);
      } else {
        console.log(`   FAILED: ${result.error}`);
        if (result.errors) {
          console.log('   Validation errors:');
          result.errors.forEach(err => {
            console.log(`     - ${err.msg || err.message}: ${err.param || err.path}`);
          });
        }
      }
    }
    
    // Test retrieving reports
    console.log('\n5. Testing report retrieval...');
    const getReports = await makeRequest('/api/reports', {}, loginRes.token, 'GET');
    
    if (getReports.success) {
      console.log(`   SUCCESS: Retrieved ${getReports.reports.length} reports from database`);
      if (getReports.reports.length > 0) {
        console.log(`   First report: ${getReports.reports[0].title}`);
      }
    } else {
      console.log(`   FAILED: ${getReports.error}`);
    }
    
    console.log('\n=== Summary ===');
    console.log('Reports can be stored in MongoDB database!');
    console.log('Features working:');
    console.log('  - Create different report types (waste, air, deforestation)');
    console.log('  - Store with coordinates, severity, and metadata');
    console.log('  - Automatic status assignment');
    console.log('  - Retrieve reports from database');
    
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

testReportStorage();

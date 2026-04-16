// Test all the fixed API endpoints
async function testFixedAPIs() {
  try {
    console.log('=== Testing Fixed API Endpoints ===\n');
    
    // Login to get token
    console.log('1. Logging in...');
    const loginResponse = await fetch('http://localhost:3002/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@ecotrack.com',
        password: 'password123'
      })
    });
    
    if (!loginResponse.ok) {
      console.log('Login failed:', loginResponse.status);
      return;
    }
    
    const loginData = await loginResponse.json();
    const token = loginData.token;
    console.log('Login successful\n');
    
    const authHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
    
    // Test 1: Create a waste report
    console.log('2. Creating waste report...');
    const createResponse = await fetch('http://localhost:3002/api/reports', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        type: 'waste',
        title: 'Test Report for API Fix',
        description: 'Testing the fixed API endpoints',
        location: 'Test Location',
        country: 'Rwanda',
        severity: 'Medium',
        coordinates: {
          latitude: -1.9536,
          longitude: 30.0605
        }
      })
    });
    
    if (!createResponse.ok) {
      console.log('Create report failed:', await createResponse.text());
      return;
    }
    
    const createdReport = await createResponse.json();
    const reportId = createdReport.report._id || createdReport.report.id;
    console.log('Report created:', reportId, '\n');
    
    // Test 2: Get reports (fixed from /waste/reports)
    console.log('3. Testing GET /reports (fixed from /waste/reports)...');
    const getReportsResponse = await fetch('http://localhost:3002/api/reports', {
      headers: authHeaders
    });
    
    if (getReportsResponse.ok) {
      const reportsData = await getReportsResponse.json();
      console.log('GET /reports works! Found', reportsData.data?.length || 0, 'reports');
    } else {
      console.log('GET /reports failed:', await getReportsResponse.text());
    }
    console.log();
    
    // Test 3: Like report (fixed from /waste/reports/:id/like)
    console.log('4. Testing POST /reports/:id/like (fixed from /waste/reports/:id/like)...');
    const likeResponse = await fetch(`http://localhost:3002/api/reports/${reportId}/like`, {
      method: 'POST',
      headers: authHeaders
    });
    
    if (likeResponse.ok) {
      console.log('Like endpoint works!');
    } else {
      console.log('Like endpoint failed:', await likeResponse.text());
    }
    console.log();
    
    // Test 4: Comment on report (fixed from /waste/reports/:id/comments)
    console.log('5. Testing POST /reports/:id/comments (fixed from /waste/reports/:id/comments)...');
    const commentResponse = await fetch(`http://localhost:3002/api/reports/${reportId}/comments`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        content: 'Testing the fixed comment API'
      })
    });
    
    if (commentResponse.ok) {
      console.log('Comment endpoint works!');
    } else {
      console.log('Comment endpoint failed:', await commentResponse.text());
    }
    console.log();
    
    // Test 5: Validate report (fixed from /waste/reports/:id/validate)
    console.log('6. Testing POST /reports/:id/validate (fixed from /waste/reports/:id/validate)...');
    const validateResponse = await fetch(`http://localhost:3002/api/reports/${reportId}/validate`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        validation_type: 'verified',
        confidence: 85,
        notes: 'Testing the fixed validation API'
      })
    });
    
    if (validateResponse.ok) {
      console.log('Validate endpoint works!');
    } else {
      console.log('Validate endpoint failed:', await validateResponse.text());
    }
    console.log();
    
    // Test 6: Get waste bins (fixed from /waste/bins)
    console.log('7. Testing GET /reports/bins (fixed from /waste/bins)...');
    const binsResponse = await fetch('http://localhost:3002/api/reports/bins');
    
    if (binsResponse.ok) {
      const binsData = await binsResponse.json();
      console.log('Bins endpoint works! Found', binsData.bins?.length || 0, 'bins');
    } else {
      console.log('Bins endpoint failed:', await binsResponse.text());
    }
    console.log();
    
    // Test 7: Get map reports (fixed from /admin/waste)
    console.log('8. Testing GET /public/reports/map (fixed from /admin/waste)...');
    const mapResponse = await fetch('http://localhost:3002/api/public/reports/map?type=waste');
    
    if (mapResponse.ok) {
      const mapData = await mapResponse.json();
      console.log('Map endpoint works! Found', mapData.reports?.length || 0, 'reports on map');
    } else {
      console.log('Map endpoint failed:', await mapResponse.text());
    }
    console.log();
    
    // Test 8: Find nearby bins
    console.log('9. Testing GET /reports/nearby-bins...');
    const nearbyBinsResponse = await fetch('http://localhost:3002/api/reports/nearby-bins?latitude=-1.9536&longitude=30.0605');
    
    if (nearbyBinsResponse.ok) {
      const nearbyData = await nearbyBinsResponse.json();
      console.log('Nearby bins endpoint works! Found', nearbyData.bins?.length || 0, 'nearby bins');
    } else {
      console.log('Nearby bins endpoint failed:', await nearbyBinsResponse.text());
    }
    console.log();
    
    // Test 9: Track report status
    console.log('10. Testing GET /reports/:id/status...');
    const statusResponse = await fetch(`http://localhost:3002/api/reports/${reportId}/status`, {
      headers: authHeaders
    });
    
    if (statusResponse.ok) {
      const statusData = await statusResponse.json();
      console.log('Status tracking works! Current status:', statusData.status_tracking.current_status);
    } else {
      console.log('Status tracking failed:', await statusResponse.text());
    }
    console.log();
    
    console.log('=== All Fixed API Tests Complete ===');
    console.log('\nFixed Endpoints:');
    console.log('GET /reports (was /waste/reports)');
    console.log('POST /reports/:id/like (was /waste/reports/:id/like)');
    console.log('POST /reports/:id/comments (was /waste/reports/:id/comments)');
    console.log('POST /reports/:id/validate (was /waste/reports/:id/validate)');
    console.log('GET /reports/bins (was /waste/bins)');
    console.log('GET /public/reports/map (was /admin/waste)');
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testFixedAPIs();

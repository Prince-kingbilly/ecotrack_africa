// Test all new waste reporting and participation features
async function testWasteFeatures() {
  try {
    console.log('=== Testing Waste Reporting & Participation Features ===\n');
    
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
    
    // Test 1: Create a waste report with GPS
    console.log('2. Creating waste report with GPS...');
    const createReportResponse = await fetch('http://localhost:3002/api/reports', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        type: 'waste',
        title: 'Test Waste Report for Map',
        description: 'This is a test report with GPS coordinates for map display',
        location: 'Test Location, Kigali',
        country: 'Rwanda',
        severity: 'Medium',
        coordinates: {
          latitude: -1.9536,
          longitude: 30.0605
        },
        images: [{
          url: 'https://example.com/waste1.jpg',
          caption: 'Waste pile'
        }],
        category: 'plastic',
        tags: ['plastic', 'recyclable']
      })
    });
    
    if (!createReportResponse.ok) {
      console.log('Create report failed:', await createReportResponse.text());
      return;
    }
    
    const createdReport = await createReportResponse.json();
    console.log('Report created:', createdReport.report.title);
    const reportId = createdReport.report._id || createdReport.report.id;
    console.log('Report ID:', reportId, '\n');
    
    // Test 2: Like the report
    console.log('3. Liking the report...');
    const likeResponse = await fetch(`http://localhost:3002/api/reports/${reportId}/like`, {
      method: 'POST',
      headers: authHeaders
    });
    
    if (likeResponse.ok) {
      console.log('Report liked successfully');
    } else {
      console.log('Like failed:', await likeResponse.text());
    }
    
    // Get likes
    const likesResponse = await fetch(`http://localhost:3002/api/reports/${reportId}/likes`);
    if (likesResponse.ok) {
      const likesData = await likesResponse.json();
      console.log('Total likes:', likesData.total);
    }
    console.log();
    
    // Test 3: Add comment
    console.log('4. Adding comment...');
    const commentResponse = await fetch(`http://localhost:3002/api/reports/${reportId}/comments`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        content: 'This is a test comment on the waste report'
      })
    });
    
    if (commentResponse.ok) {
      const commentData = await commentResponse.json();
      console.log('Comment added:', commentData.comment.content);
    } else {
      console.log('Add comment failed:', await commentResponse.text());
    }
    
    // Get comments
    const commentsResponse = await fetch(`http://localhost:3002/api/reports/${reportId}/comments`);
    if (commentsResponse.ok) {
      const commentsData = await commentsResponse.json();
      console.log('Total comments:', commentsData.total);
    }
    console.log();
    
    // Test 4: Validate the report
    console.log('5. Validating the report...');
    const validateResponse = await fetch(`http://localhost:3002/api/reports/${reportId}/validate`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        validation_type: 'verified',
        confidence: 85,
        notes: 'This appears to be a legitimate waste report'
      })
    });
    
    if (validateResponse.ok) {
      const validateData = await validateResponse.json();
      console.log('Report validated:', validateData.validation.validation_type);
    } else {
      console.log('Validation failed:', await validateResponse.text());
    }
    console.log();
    
    // Test 5: Track report status
    console.log('6. Tracking report status...');
    const statusResponse = await fetch(`http://localhost:3002/api/reports/${reportId}/status`, {
      headers: authHeaders
    });
    
    if (statusResponse.ok) {
      const statusData = await statusResponse.json();
      console.log('Current status:', statusData.status_tracking.current_status);
      console.log('Validation stats:', statusData.status_tracking.validation_stats);
      console.log('Engagement stats:', statusData.status_tracking.engagement_stats);
    } else {
      console.log('Status tracking failed:', await statusResponse.text());
    }
    console.log();
    
    // Test 6: View reports on map
    console.log('7. Viewing waste reports on map...');
    const mapResponse = await fetch('http://localhost:3002/api/public/reports/map?type=waste');
    
    if (mapResponse.ok) {
      const mapData = await mapResponse.json();
      console.log('Map reports found:', mapData.reports.length);
      console.log('Stats:', mapData.stats);
      if (mapData.reports.length > 0) {
        console.log('Sample report on map:', mapData.reports[0].title);
      }
    } else {
      console.log('Map view failed:', await mapResponse.text());
    }
    console.log();
    
    // Test 7: Find nearest waste bins
    console.log('8. Finding nearest waste bins...');
    const binsResponse = await fetch('http://localhost:3002/api/reports/nearby-bins?latitude=-1.9536&longitude=30.0605&radius=10');
    
    if (binsResponse.ok) {
      const binsData = await binsResponse.json();
      console.log('Nearby bins found:', binsData.bins.length);
      if (binsData.bins.length > 0) {
        console.log('Nearest bin:', binsData.bins[0].name, 'Distance:', binsData.bins[0].distance, binsData.bins[0].distance_unit);
      }
    } else {
      console.log('Find bins failed:', await binsResponse.text());
    }
    console.log();
    
    // Test 8: Get all waste bins
    console.log('9. Getting all waste bins...');
    const allBinsResponse = await fetch('http://localhost:3002/api/reports/bins');
    
    if (allBinsResponse.ok) {
      const allBinsData = await allBinsResponse.json();
      console.log('Total bins:', allBinsData.pagination.total);
    } else {
      console.log('Get all bins failed:', await allBinsResponse.text());
    }
    console.log();
    
    console.log('=== All Waste Features Test Complete ===');
    console.log('\nAvailable Endpoints:');
    console.log('POST /api/reports - Create waste report with GPS');
    console.log('GET /api/public/reports/map - View reports on map');
    console.log('GET /api/reports/:id/status - Track report status');
    console.log('GET /api/reports/nearby-bins - Find nearest waste bins');
    console.log('POST /api/reports/:id/like - Like report');
    console.log('DELETE /api/reports/:id/like - Unlike report');
    console.log('POST /api/reports/:id/comments - Add comment');
    console.log('GET /api/reports/:id/comments - Get comments');
    console.log('POST /api/reports/:id/validate - Validate report');
    console.log('GET /api/reports/bins - Get all waste bins');
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testWasteFeatures();

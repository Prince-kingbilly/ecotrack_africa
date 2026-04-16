// Test the new /api/admin/waste endpoint
async function testAdminWasteEndpoint() {
  try {
    console.log('🧪 Testing /api/admin/waste endpoint...');
    
    // First, login to get a fresh token
    const loginResponse = await fetch('http://localhost:3002/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@ecotrack.com',
        password: 'password123'
      })
    });
    
    const loginData = await loginResponse.json();
    if (!loginResponse.ok) {
      throw new Error('Login failed');
    }
    
    const token = loginData.token;
    console.log('✅ Login successful');
    
    // Test the new /api/admin/waste endpoint
    const response = await fetch('http://localhost:3002/api/admin/waste?limit=100', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const result = await response.json();
    console.log('📊 Admin Waste Endpoint Status:', response.status);
    console.log('📊 Admin Waste Endpoint Result:', result);
    
    if (response.ok) {
      console.log('✅ /api/admin/waste endpoint working!');
      console.log('📈 Total waste reports:', result.total);
      console.log('📋 Waste reports found:', result.data?.length || 0);
      
      if (result.data && result.data.length > 0) {
        console.log('🗑️ First waste report:', {
          id: result.data[0].id,
          title: result.data[0].title,
          type: result.data[0].type,
          status: result.data[0].status,
          created_at: result.data[0].created_at
        });
      }
    } else {
      console.log('❌ /api/admin/waste endpoint failed:', result);
    }
    
    // Also test report creation without GPS
    console.log('\n🧪 Testing report creation without GPS...');
    const reportData = {
      type: 'waste',
      title: 'Test Report Without GPS',
      description: 'This is a test report created without GPS coordinates',
      location: 'Kigali, Rwanda',
      country: 'Rwanda',
      severity: 'Medium',
      // No coordinates field - GPS is optional
      images: [],
      category: 'plastic',
      tags: ['test', 'no-gps']
    };

    const createResponse = await fetch('http://localhost:3002/api/reports', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(reportData)
    });

    const createResult = await createResponse.json();
    console.log('📝 Report Creation (No GPS) Status:', createResponse.status);
    console.log('📝 Report Creation (No GPS) Result:', createResult);
    
    if (createResponse.ok) {
      console.log('✅ Report created successfully without GPS!');
    } else {
      console.log('❌ Report creation failed:', createResult);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testAdminWasteEndpoint();

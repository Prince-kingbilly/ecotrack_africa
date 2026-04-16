// Test frontend report creation with real API
async function testFrontendReportCreation() {
  try {
    console.log('🧪 Testing frontend report creation...');
    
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
    
    // Test report creation with frontend-style data
    const reportData = {
      type: 'waste',
      title: 'Frontend Test Report',
      description: 'This is a test report created from frontend simulation',
      location: 'Kigali, Rwanda',
      country: 'Rwanda',
      severity: 'Medium',
      coordinates: {
        latitude: -1.9441,
        longitude: 30.0619
      },
      images: [{
        url: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/8A8A',
        caption: 'Test waste image'
      }],
      category: 'plastic',
      tags: ['plastic', 'test', 'frontend']
    };

    const response = await fetch('http://localhost:3002/api/reports', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(reportData)
    });

    const result = await response.json();
    console.log('📝 Frontend Report Creation Status:', response.status);
    console.log('📝 Frontend Report Creation Result:', result);
    
    if (response.ok) {
      console.log('✅ Frontend report created successfully!');
      console.log('📊 Report ID:', result.report.id);
      console.log('📊 Report Title:', result.report.title);
      console.log('📊 Report Type:', result.report.type);
      console.log('📊 GPS Coordinates:', result.report.coordinates);
      console.log('📊 Images Count:', result.report.images?.length || 0);
      
      // Verify it appears in admin reports
      const adminResponse = await fetch('http://localhost:3002/api/admin/reports', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const adminResult = await adminResponse.json();
      console.log('🔍 Admin Reports Check - Total:', adminResult.total);
      
      const newReport = adminResult.data.find(r => r.id === result.report.id);
      if (newReport) {
        console.log('✅ Report found in admin dashboard!');
        console.log('📋 Admin View:', {
          id: newReport.id,
          title: newReport.title,
          type: newReport.type,
          status: newReport.status,
          created_at: newReport.created_at
        });
      } else {
        console.log('❌ Report not found in admin dashboard');
      }
      
    } else {
      console.log('❌ Frontend report creation failed:', result);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testFrontendReportCreation();

// Test waste report creation with photos and GPS
async function testReportCreation() {
  try {
    console.log('🧪 Testing waste report creation...');
    
    const reportData = {
      type: 'waste',
      title: 'Test Waste Report',
      description: 'This is a test waste report with GPS coordinates and images',
      location: 'Kigali, Rwanda',
      country: 'Rwanda',
      severity: 'Medium',
      coordinates: {
        latitude: -1.9441,
        longitude: 30.0619
      },
      images: [
        {
          url: 'https://example.com/waste1.jpg',
          caption: 'Plastic waste found near river'
        },
        {
          url: 'https://example.com/waste2.jpg', 
          caption: 'Close-up of plastic bottles'
        }
      ],
      category: 'plastic',
      tags: ['plastic', 'river', 'pollution']
    };

    const response = await fetch('http://localhost:3002/api/reports', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5Y2UxOWJhYjJkYzY2MTk4YzU1YTBiYiIsImVtYWlsIjoiYWRtaW5AZWNvdHJhY2suY29tIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzc1MjM5MzUyLCJleHAiOjE3NzU4NDQxNTJ9.tOnfgisvHjrwoNRDXwDXVAbLAkwOTpcN1G3O1-K3Ho4'
      },
      body: JSON.stringify(reportData)
    });

    const result = await response.json();
    console.log('📝 Report Creation Status:', response.status);
    console.log('📝 Report Creation Result:', result);
    
    if (response.ok) {
      console.log('✅ Waste report created successfully!');
      
      // Test getting the report
      const getResponse = await fetch(`http://localhost:3002/api/reports/${result.report.id}`, {
        headers: {
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5Y2UxOWJhYjJkYzY2MTk4YzU1YTBiYiIsImVtYWlsIjoiYWRtaW5AZWNvdHJhY2suY29tIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzc1MjM5MzUyLCJleHAiOjE3NzU4NDQxNTJ9.tOnfgisvHjrwoNRDXwDXVAbLAkwOTpcN1G3O1-K3Ho4'
        }
      });
      
      const getResult = await getResponse.json();
      console.log('📖 Get Report Status:', getResponse.status);
      console.log('📖 Get Report Result:', getResult);
      
    } else {
      console.log('❌ Report creation failed:', result);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testReportCreation();

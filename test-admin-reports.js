// Test admin reports endpoint
async function testAdminReports() {
  try {
    console.log('🔧 Testing admin reports endpoint...');
    
    const response = await fetch('http://localhost:3002/api/admin/reports', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5Y2UxOWJhYjJkYzY2MTk4YzU1YTBiYiIsImVtYWlsIjoiYWRtaW5AZWNvdHJhY2suY29tIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzc1MjM5MzUyLCJleHAiOjE3NzU4NDQxNTJ9.tOnfgisvHjrwoNRDXwDXVAbLAkwOTpcN1G3O1-K3Ho4'
      }
    });

    const result = await response.json();
    console.log('📊 Admin Reports Status:', response.status);
    console.log('📊 Admin Reports Result:', result);
    
    if (response.ok) {
      console.log('✅ Admin reports endpoint working!');
      console.log('📈 Total reports:', result.pagination?.total || result.data?.length || 0);
      
      if (result.data && result.data.length > 0) {
        console.log('📝 First report:', {
          id: result.data[0]._id,
          title: result.data[0].title,
          type: result.data[0].type,
          status: result.data[0].status,
          createdAt: result.data[0].createdAt
        });
      }
    } else {
      console.log('❌ Admin reports failed:', result);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testAdminReports();

// Test if frontend can access admin reports endpoint
async function testFrontendAccess() {
  try {
    console.log('🧪 Testing frontend access to admin reports...');
    
    // Test the exact endpoint the frontend should call
    const response = await fetch('http://localhost:3002/api/admin/reports', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5Y2UxOWJhYjJkYzY2MTk4YzU1YTBiYiIsImVtYWlsIjoiYWRtaW5AZWNvdHJhY2suY29tIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzc1MjM5MzUyLCJleHAiOjE3NzU4NDQxNTJ9.tOnfgisvHjrwoNRDXwDXVAbLAkwOTpcN1G3O1-K3Ho4'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    
    console.log('✅ API call successful');
    console.log('📊 Status:', response.status);
    console.log('📊 Data structure:', {
      hasData: !!result.data,
      isArray: Array.isArray(result.data),
      length: result.data?.length,
      total: result.total,
      hasRequiredFields: result.data?.length > 0 ? {
        id: 'id' in result.data[0],
        title: 'title' in result.data[0],
        type: 'type' in result.data[0],
        status: 'status' in result.data[0],
        created_at: 'created_at' in result.data[0]
      } : null
    });

    // Check if data matches frontend expectations
    if (result.data && result.data.length > 0) {
      const sample = result.data[0];
      console.log('📋 Sample report:', {
        id: sample.id,
        title: sample.title,
        type: sample.type,
        status: sample.status,
        created_at: sample.created_at,
        idType: typeof sample.id,
        created_atType: typeof sample.created_at
      });
    }

    console.log('🎯 Frontend should be able to display', result.total, 'reports');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testFrontendAccess();

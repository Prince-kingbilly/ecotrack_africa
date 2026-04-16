// Test the exact API call that the frontend makes
async function testFrontendApiCall() {
  try {
    console.log('🧪 Testing exact frontend API call...');
    
    // Import the API client the same way frontend does
    const API_BASE_FIXED = 'http://localhost:3002/api';
    
    // Simulate the exact API call from AdminDashboard.tsx
    const apiCall = async (endpoint, options = {}) => {
      const url = `${API_BASE_FIXED}${endpoint}`;
      const params = options.params ? new URLSearchParams(options.params).toString() : '';
      const fullUrl = params ? `${url}?${params}` : url;
      
      console.log('🚀 Making API call to:', fullUrl);
      
      // Get token (simulate logged in admin)
      const loginResponse = await fetch(`${API_BASE_FIXED}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'admin@ecotrack.com',
          password: 'password123'
        })
      });
      
      const loginData = await loginResponse.json();
      const token = loginData.token;
      
      // Make the exact same call as frontend
      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('📊 Response status:', response.status);
      console.log('📊 Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        const error = await response.json();
        console.log('❌ API call failed:', error);
        throw new Error(error.error || `HTTP ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ API call successful');
      console.log('📊 Response data structure:', {
        hasData: !!data.data,
        isArray: Array.isArray(data.data),
        dataLength: data.data?.length,
        total: data.total,
        page: data.page,
        limit: data.limit,
        totalPages: data.totalPages
      });
      
      if (data.data && data.data.length > 0) {
        console.log('📋 First report sample:', data.data[0]);
        console.log('📋 All report IDs:', data.data.map(r => ({ id: r.id, title: r.title })));
      }
      
      return { data };
    };
    
    // Test the exact call from AdminDashboard.tsx
    const result = await apiCall('/admin/reports', {
      params: {
        page: 1,
        limit: 10,
        status: undefined // This simulates statusFilter === 'all'
      }
    });
    
    // Simulate what the frontend does
    const reports = result.data?.data || [];
    console.log('🎯 Frontend reports array length:', reports.length);
    
    if (reports.length === 0) {
      console.log('❌ Frontend would show "No reports found"');
    } else {
      console.log('✅ Frontend should show', reports.length, 'reports');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('❌ Full error:', error);
  }
}

testFrontendApiCall();

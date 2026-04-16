// Debug frontend admin dashboard API call
async function debugFrontendAdminCall() {
  try {
    console.log('🔍 Debugging frontend admin dashboard call...');
    
    // Simulate frontend API call exactly as it would happen
    const API_BASE_FIXED = 'http://localhost:3002/api';
    
    // First, login as admin (same as frontend would)
    console.log('🔐 Logging in as admin...');
    const loginResponse = await fetch(`${API_BASE_FIXED}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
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
    console.log('✅ Login successful, token received');
    
    // Store token in localStorage (simulate frontend)
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
    
    // Test admin reports call exactly as frontend would make it
    console.log('📊 Making admin reports call...');
    const url = `${API_BASE_FIXED}/admin/reports`;
    console.log('🚀 Request URL:', url);
    console.log('🔑 Headers:', headers);
    
    const response = await fetch(url, { headers });
    
    console.log('📊 Response Status:', response.status);
    console.log('📊 Response Headers:', Object.fromEntries(response.headers.entries()));
    
    const result = await response.json();
    console.log('📊 Response Data:', result);
    
    // Check if data structure matches what frontend expects
    if (result.data && Array.isArray(result.data)) {
      console.log('✅ Data is array, length:', result.data.length);
      
      if (result.data.length > 0) {
        console.log('📋 First report structure:', Object.keys(result.data[0]));
        console.log('📋 First report sample:', result.data[0]);
        
        // Check if required fields exist
        const requiredFields = ['id', 'title', 'type', 'status', 'user_id', 'severity', 'created_at'];
        const missingFields = requiredFields.filter(field => !(field in result.data[0]));
        
        if (missingFields.length > 0) {
          console.log('❌ Missing required fields:', missingFields);
        } else {
          console.log('✅ All required fields present');
        }
      } else {
        console.log('⚠️ Data array is empty');
      }
    } else {
      console.log('❌ Data is not an array or missing');
      console.log('❌ Actual structure:', typeof result, result);
    }
    
    // Test the waste endpoint too
    console.log('\n🗑️ Testing waste endpoint...');
    const wasteResponse = await fetch(`${API_BASE_FIXED}/admin/waste`, { headers });
    const wasteResult = await wasteResponse.json();
    console.log('🗑️ Waste endpoint status:', wasteResponse.status);
    console.log('🗑️ Waste endpoint data count:', wasteResult.data?.length || 0);
    
  } catch (error) {
    console.error('❌ Debug failed:', error.message);
    console.error('❌ Full error:', error);
  }
}

debugFrontendAdminCall();

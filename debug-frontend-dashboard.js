// Debug frontend admin dashboard step by step
async function debugFrontendDashboard() {
  try {
    console.log('🔍 Debugging frontend admin dashboard...');
    
    // Step 1: Test if frontend can reach backend
    console.log('\n📡 Step 1: Testing backend connectivity...');
    const healthResponse = await fetch('http://localhost:3002/health');
    console.log('Health check status:', healthResponse.status);
    if (!healthResponse.ok) {
      console.log('❌ Backend not accessible');
      return;
    }
    console.log('✅ Backend accessible');
    
    // Step 2: Test admin login
    console.log('\n🔐 Step 2: Testing admin login...');
    const loginResponse = await fetch('http://localhost:3002/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@ecotrack.com',
        password: 'password123'
      })
    });
    
    if (!loginResponse.ok) {
      console.log('❌ Login failed:', loginResponse.status);
      return;
    }
    
    const loginData = await loginResponse.json();
    const token = loginData.token;
    console.log('✅ Login successful, token length:', token.length);
    
    // Step 3: Test admin reports with exact frontend headers
    console.log('\n📊 Step 3: Testing admin reports endpoint...');
    const reportsResponse = await fetch('http://localhost:3002/api/admin/reports', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('Reports response status:', reportsResponse.status);
    console.log('Reports response headers:', Object.fromEntries(reportsResponse.headers.entries()));
    
    if (!reportsResponse.ok) {
      const error = await reportsResponse.json();
      console.log('❌ Reports API failed:', error);
      return;
    }
    
    const reportsData = await reportsResponse.json();
    console.log('✅ Reports API successful');
    console.log('Response structure:', {
      hasData: !!reportsData.data,
      isArray: Array.isArray(reportsData.data),
      dataLength: reportsData.data?.length,
      total: reportsData.total,
      page: reportsData.page,
      limit: reportsData.limit
    });
    
    // Step 4: Check if data matches frontend expectations
    console.log('\n🔍 Step 4: Validating data structure...');
    if (reportsData.data && reportsData.data.length > 0) {
      const sample = reportsData.data[0];
      const requiredFields = ['id', 'title', 'type', 'status', 'severity', 'created_at'];
      const fieldStatus = {};
      
      requiredFields.forEach(field => {
        fieldStatus[field] = {
          exists: field in sample,
          type: typeof sample[field],
          value: sample[field]
        };
      });
      
      console.log('Sample report fields:', fieldStatus);
      
      // Check if any required fields are missing
      const missingFields = requiredFields.filter(field => !(field in sample));
      if (missingFields.length > 0) {
        console.log('❌ Missing required fields:', missingFields);
      } else {
        console.log('✅ All required fields present');
      }
      
      console.log('📋 Sample report data:', sample);
    } else {
      console.log('❌ No reports data found');
    }
    
    // Step 5: Test CORS specifically from frontend origin
    console.log('\n🌐 Step 5: Testing CORS from frontend origin...');
    const corsTestResponse = await fetch('http://localhost:3002/api/admin/reports', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'Origin': 'http://localhost:8082'
      }
    });
    
    console.log('CORS test status:', corsTestResponse.status);
    console.log('CORS headers:', {
      'Access-Control-Allow-Origin': corsTestResponse.headers.get('Access-Control-Allow-Origin'),
      'Access-Control-Allow-Methods': corsTestResponse.headers.get('Access-Control-Allow-Methods'),
      'Access-Control-Allow-Headers': corsTestResponse.headers.get('Access-Control-Allow-Headers')
    });
    
    console.log('\n✅ Debugging complete - frontend should be able to display', reportsData.total, 'reports');
    
  } catch (error) {
    console.error('❌ Debug failed:', error.message);
    console.error('❌ Full error:', error);
  }
}

debugFrontendDashboard();

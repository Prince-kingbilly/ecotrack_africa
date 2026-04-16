// Test frontend access to admin dashboard
async function testFrontendAdminAccess() {
  try {
    console.log('🧪 Testing frontend admin dashboard access...');
    
    // Simulate frontend login
    const loginResponse = await fetch('http://localhost:3002/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@ecotrack.com',
        password: 'password123'
      })
    });
    
    if (!loginResponse.ok) {
      throw new Error('Login failed');
    }
    
    const loginData = await loginResponse.json();
    const token = loginData.token;
    console.log('✅ Login successful');
    
    // Test admin reports call with the same token
    const reportsResponse = await fetch('http://localhost:3002/api/admin/reports', {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('📊 Admin reports status:', reportsResponse.status);
    
    if (!reportsResponse.ok) {
      const error = await reportsResponse.json();
      console.log('❌ Admin reports failed:', error);
      return;
    }
    
    const reportsData = await reportsResponse.json();
    console.log('✅ Admin reports successful');
    console.log('📊 Total reports:', reportsData.total);
    console.log('📊 Reports array length:', reportsData.data?.length);
    
    if (reportsData.data && reportsData.data.length > 0) {
      console.log('📋 First report:', {
        id: reportsData.data[0].id,
        title: reportsData.data[0].title,
        type: reportsData.data[0].type,
        status: reportsData.data[0].status,
        created_at: reportsData.data[0].created_at
      });
      console.log('✅ Frontend should be able to display', reportsData.total, 'reports');
    } else {
      console.log('❌ No reports found in response');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testFrontendAdminAccess();

// Test admin reports with proper authentication
async function testWithAuth() {
  try {
    console.log('🔐 Testing admin reports with authentication...');
    
    // Step 1: Login to get token
    console.log('📝 Logging in as admin...');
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
    
    // Step 2: Test admin reports with token
    console.log('📊 Testing admin reports with token...');
    const reportsResponse = await fetch('http://localhost:3002/api/admin/reports', {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('📊 Reports response status:', reportsResponse.status);
    
    if (!reportsResponse.ok) {
      const error = await reportsResponse.json();
      console.log('❌ Reports call failed:', error);
      return;
    }
    
    const reportsData = await reportsResponse.json();
    console.log('✅ Reports call successful');
    console.log('📊 Total reports:', reportsData.total);
    console.log('📊 Reports array length:', reportsData.data?.length);
    
    if (reportsData.data && reportsData.data.length > 0) {
      console.log('📋 First 3 reports:');
      reportsData.data.slice(0, 3).forEach((report, index) => {
        console.log(`  ${index + 1}. ID: ${report.id}, Title: ${report.title}, Status: ${report.status}`);
      });
    }
    
    // Step 3: Show the token for manual testing
    console.log('\n🔑 For manual browser testing, add this header:');
    console.log('Authorization: Bearer', token);
    console.log('\n💡 Use browser dev tools to add this header in Network tab or use curl:');
    console.log(`curl -H "Authorization: Bearer ${token}" http://localhost:3002/api/admin/reports`);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testWithAuth();

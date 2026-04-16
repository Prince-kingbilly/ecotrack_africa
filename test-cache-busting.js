// Test with cache-busting to simulate fresh frontend load
async function testWithCacheBusting() {
  try {
    console.log('🔄 Testing with cache-busting...');
    
    // Get fresh token
    const loginResponse = await fetch('http://localhost:3002/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@ecotrack.com',
        password: 'password123'
      })
    });
    
    const loginData = await loginResponse.json();
    const token = loginData.token;
    
    // Test with cache-busting timestamp
    const timestamp = Date.now();
    const cacheBustedUrl = `http://localhost:3002/api/admin/reports?page=1&limit=10&status=undefined&_t=${timestamp}`;
    
    console.log('🚀 Cache-busted URL:', cacheBustedUrl);
    
    const response = await fetch(cacheBustedUrl, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      }
    });
    
    console.log('📊 Cache-busted response status:', response.status);
    
    if (!response.ok) {
      const error = await response.json();
      console.log('❌ Cache-busted call failed:', error);
      return;
    }
    
    const data = await response.json();
    console.log('✅ Cache-busted call successful');
    console.log('📊 Data length:', data.data?.length);
    console.log('📊 Total:', data.total);
    
    // Also test without the status parameter (like frontend should send)
    console.log('\n🔍 Testing without status parameter...');
    const cleanUrl = `http://localhost:3002/api/admin/reports?page=1&limit=10&_t=${timestamp}`;
    
    const cleanResponse = await fetch(cleanUrl, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'Cache-Control': 'no-cache'
      }
    });
    
    console.log('📊 Clean URL status:', cleanResponse.status);
    
    if (cleanResponse.ok) {
      const cleanData = await cleanResponse.json();
      console.log('✅ Clean URL successful');
      console.log('📊 Clean data length:', cleanData.data?.length);
      console.log('📊 Clean total:', cleanData.total);
    }
    
    console.log('\n💡 Frontend troubleshooting steps:');
    console.log('1. Clear browser cache and refresh');
    console.log('2. Clear React Query cache (localStorage)');
    console.log('3. Check browser dev tools Network tab for actual API calls');
    console.log('4. Check browser dev tools Console for errors');
    
  } catch (error) {
    console.error('❌ Cache-busting test failed:', error.message);
  }
}

testWithCacheBusting();

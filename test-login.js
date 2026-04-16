// Test login and get token
async function testLogin() {
  try {
    console.log('Testing login...');
    
    const response = await fetch('http://localhost:3002/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@ecotrack.com',
        password: 'password123'
      })
    });
    
    const data = await response.json();
    console.log('Login response:', response.status, data);
    
    if (response.ok && data.token) {
      console.log('✅ Login successful! Token:', data.token.substring(0, 50) + '...');
      
      // Test admin stats with token
      const statsResponse = await fetch('http://localhost:3002/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${data.token}`,
          'Content-Type': 'application/json',
        }
      });
      
      const statsData = await statsResponse.json();
      console.log('📊 Admin stats response:', statsResponse.status, statsData);
    } else {
      console.log('❌ Login failed:', data);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testLogin();

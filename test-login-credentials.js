// Test login with admin credentials
async function testLogin() {
  try {
    console.log('Testing login with admin credentials...');
    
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
    console.log('🔑 Login Response Status:', response.status);
    console.log('🔑 Login Response Data:', data);
    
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
      console.log('📊 Admin Stats Status:', statsResponse.status);
      console.log('📊 Admin Stats Data:', statsData);
      
    } else {
      console.log('❌ Login failed:', data);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testLogin();

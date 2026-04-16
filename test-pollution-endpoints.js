// Test pollution endpoints
async function testPollutionEndpoints() {
  try {
    console.log('=== Testing Pollution Endpoints ===\n');
    
    // Login to get token
    const loginResponse = await fetch('http://localhost:3002/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@ecotrack.com',
        password: 'password123'
      })
    });
    
    if (!loginResponse.ok) {
      console.log('Login failed');
      return;
    }
    
    const loginData = await loginResponse.json();
    const token = loginData.token;
    
    console.log('Login successful');
    console.log('Token:', token ? 'Set' : 'Not set');
    
    // Test 1: Get pollution reports
    console.log('\n1. Testing GET /api/reports/pollution...');
    const pollutionResponse = await fetch('http://localhost:3002/api/reports/pollution', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Status:', pollutionResponse.status);
    
    if (pollutionResponse.ok) {
      const pollutionData = await pollutionResponse.json();
      console.log('Pollution data:', pollutionData);
      console.log('Number of incidents:', pollutionData.data?.length || 0);
    } else {
      const error = await pollutionResponse.text();
      console.log('Error:', error);
    }
    
    // Test 2: Get pollution stats
    console.log('\n2. Testing GET /api/reports/pollution/stats...');
    const statsResponse = await fetch('http://localhost:3002/api/reports/pollution/stats', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Status:', statsResponse.status);
    
    if (statsResponse.ok) {
      const statsData = await statsResponse.json();
      console.log('Stats data:', statsData);
    } else {
      const error = await statsResponse.text();
      console.log('Error:', error);
    }
    
    // Test 3: Get user pollution reports
    console.log('\n3. Testing GET /api/reports/user/pollution-reports...');
    const userPollutionResponse = await fetch('http://localhost:3002/api/reports/user/pollution-reports', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Status:', userPollutionResponse.status);
    
    if (userPollutionResponse.ok) {
      const userPollutionData = await userPollutionResponse.json();
      console.log('User pollution data:', userPollutionData);
      console.log('User incidents:', userPollutionData.data?.length || 0);
    } else {
      const error = await userPollutionResponse.text();
      console.log('Error:', error);
    }
    
    console.log('\n=== Test Complete ===');
    console.log('Pollution endpoints test completed');
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testPollutionEndpoints();

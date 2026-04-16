// Test API connection
const API_BASE = 'http://localhost:3002/api';

async function testAPI() {
  try {
    console.log('Testing API connection...');
    
    // Test health endpoint
    const healthResponse = await fetch(`${API_BASE}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData);
    
    // Test admin stats (should fail without auth)
    const statsResponse = await fetch(`${API_BASE}/admin/stats`);
    console.log('📊 Admin stats status:', statsResponse.status);
    
    if (statsResponse.status === 401) {
      console.log('✅ Admin API correctly requires authentication');
    }
    
  } catch (error) {
    console.error('❌ API test failed:', error.message);
  }
}

testAPI();

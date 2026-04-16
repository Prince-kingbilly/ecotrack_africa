// Test the map API endpoint to verify it's working
async function testMapAPI() {
  try {
    console.log('=== Testing Map API Endpoint ===\n');
    
    // Test the public map endpoint
    console.log('1. Testing GET /public/reports/map?type=waste...');
    const mapResponse = await fetch('http://localhost:3002/api/public/reports/map?type=waste&limit=10');
    
    console.log('Status:', mapResponse.status);
    
    if (!mapResponse.ok) {
      const error = await mapResponse.text();
      console.log('Error:', error);
      return;
    }
    
    const data = await mapResponse.json();
    console.log('Response structure:');
    console.log('- success:', data.success);
    console.log('- reports count:', data.reports?.length || 0);
    console.log('- stats:', data.stats);
    
    if (data.reports && data.reports.length > 0) {
      console.log('\nSample report:');
      const sample = data.reports[0];
      console.log('- id:', sample.id);
      console.log('- title:', sample.title);
      console.log('- type:', sample.type);
      console.log('- coordinates:', sample.coordinates);
      console.log('- location:', sample.location);
    }
    
    console.log('\n=== Map API Test Complete ===');
    console.log('The API is working correctly. The frontend should be able to fetch map data.');
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testMapAPI();

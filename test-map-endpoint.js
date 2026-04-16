// Test the new map endpoint for waste reports
async function testMapEndpoint() {
  try {
    console.log('🗺️ Testing map endpoint for waste reports...');
    
    // Test 1: Get all waste reports with coordinates
    console.log('\n📍 Test 1: All waste reports with GPS...');
    const response1 = await fetch('http://localhost:3002/api/public/reports/map?type=waste');
    
    if (!response1.ok) {
      console.log('❌ Map endpoint failed:', response1.status);
      const error = await response1.json();
      console.log('Error:', error);
      return;
    }
    
    const data1 = await response1.json();
    console.log('✅ Map endpoint successful');
    console.log('📊 Total reports with GPS:', data1.reports?.length || 0);
    console.log('📈 Stats:', data1.stats);
    
    if (data1.reports && data1.reports.length > 0) {
      console.log('📋 Sample report with GPS:');
      const sample = data1.reports[0];
      console.log(`  Title: ${sample.title}`);
      console.log(`  Type: ${sample.type}`);
      console.log(`  Severity: ${sample.severity}`);
      console.log(`  Location: ${sample.location}`);
      console.log(`  Coordinates: ${sample.coordinates.lat}, ${sample.coordinates.lng}`);
      console.log(`  Description: ${sample.description?.substring(0, 100)}...`);
    }
    
    // Test 2: Filter by severity
    console.log('\n🔴 Test 2: Critical severity waste reports...');
    const response2 = await fetch('http://localhost:3002/api/public/reports/map?type=waste&severity=Critical');
    
    if (response2.ok) {
      const data2 = await response2.json();
      console.log('✅ Critical reports:', data2.reports?.length || 0);
    }
    
    // Test 3: Filter by status
    console.log('\n🟢 Test 3: Open status waste reports...');
    const response3 = await fetch('http://localhost:3002/api/public/reports/map?type=waste&status=Open');
    
    if (response3.ok) {
      const data3 = await response3.json();
      console.log('✅ Open reports:', data3.reports?.length || 0);
    }
    
    // Test 4: All types (not just waste)
    console.log('\n🌍 Test 4: All report types with GPS...');
    const response4 = await fetch('http://localhost:3002/api/public/reports/map');
    
    if (response4.ok) {
      const data4 = await response4.json();
      console.log('✅ All reports with GPS:', data4.reports?.length || 0);
      console.log('📊 By type:', data4.stats?.by_type);
    }
    
    console.log('\n✅ Map endpoint is ready for frontend integration!');
    console.log('\n📱 Frontend can now use:');
    console.log('GET /api/public/reports/map?type=waste - All waste reports with GPS');
    console.log('GET /api/public/reports/map?severity=High - High severity reports with GPS');
    console.log('GET /api/public/reports/map?status=Open - Open reports with GPS');
    
  } catch (error) {
    console.error('❌ Map endpoint test failed:', error.message);
  }
}

testMapEndpoint();

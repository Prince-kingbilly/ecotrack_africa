// Test the recent activity endpoint
async function testRecentActivity() {
  try {
    console.log('=== Testing Recent Activity Endpoint ===\n');
    
    // Test 1: Get all recent activity
    console.log('1. Testing GET /reports/recent (all types)...');
    const response1 = await fetch('http://localhost:3002/api/reports/recent?limit=10');
    
    console.log('Status:', response1.status);
    
    if (!response1.ok) {
      const error = await response1.text();
      console.log('Error:', error);
      return;
    }
    
    const data1 = await response1.json();
    console.log('Response structure:');
    console.log('- success:', data1.success);
    console.log('- activities count:', data1.activities?.length || 0);
    console.log('- stats:', data1.stats);
    
    if (data1.activities && data1.activities.length > 0) {
      console.log('\nSample recent activities:');
      data1.activities.slice(0, 3).forEach((activity, index) => {
        console.log(`${index + 1}. ${activity.type} - ${activity.title}`);
        console.log(`   Status: ${activity.status} | Severity: ${activity.severity}`);
        console.log(`   Location: ${activity.location}`);
        console.log(`   Time: ${activity.time_ago}`);
        console.log('');
      });
    }
    
    // Test 2: Filter by type (waste only)
    console.log('2. Testing GET /reports/recent?type=waste...');
    const response2 = await fetch('http://localhost:3002/api/reports/recent?type=waste&limit=5');
    
    if (response2.ok) {
      const data2 = await response2.json();
      console.log('Waste reports found:', data2.activities?.length || 0);
      if (data2.activities?.length > 0) {
        console.log('Sample waste report:', data2.activities[0].title);
      }
    } else {
      console.log('Waste filter failed:', await response2.text());
    }
    
    // Test 3: Filter by status (open only)
    console.log('\n3. Testing GET /reports/recent?status=Open...');
    const response3 = await fetch('http://localhost:3002/api/reports/recent?status=Open&limit=5');
    
    if (response3.ok) {
      const data3 = await response3.json();
      console.log('Open reports found:', data3.activities?.length || 0);
      if (data3.activities?.length > 0) {
        console.log('Sample open report:', data3.activities[0].title);
      }
    } else {
      console.log('Status filter failed:', await response3.text());
    }
    
    // Test 4: Combined filters
    console.log('\n4. Testing GET /reports/recent?type=pollution&status=Investigating...');
    const response4 = await fetch('http://localhost:3002/api/reports/recent?type=pollution&status=Investigating&limit=3');
    
    if (response4.ok) {
      const data4 = await response4.json();
      console.log('Pollution investigating reports found:', data4.activities?.length || 0);
    } else {
      console.log('Combined filter failed:', await response4.text());
    }
    
    console.log('\n=== Recent Activity Test Complete ===');
    console.log('\nAvailable filters:');
    console.log('- type: waste, air, water, noise, deforestation, other, all');
    console.log('- status: Open, Investigating, Verified, Resolved, all');
    console.log('- limit: number of results (default: 10)');
    
    console.log('\nExpected format matches your UI design:');
    console.log('- Type (Waste, Pollution, Tree Planted, etc.)');
    console.log('- Status (Open, Investigating, Verified, Resolved)');
    console.log('- Severity (high, medium, low)');
    console.log('- Location (City, Country)');
    console.log('- Time ago (2 hours ago, 1 day ago, etc.)');
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testRecentActivity();

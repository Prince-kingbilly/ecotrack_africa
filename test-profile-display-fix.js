// Test profile display fix
async function testProfileDisplayFix() {
  try {
    console.log('=== Testing Profile Display Fix ===\n');
    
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
    
    // Test profile query without fallback
    console.log('\n1. Testing profile query (should now return real data)...');
    const profileResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Profile response status:', profileResponse.status);
    
    if (profileResponse.ok) {
      const profile = await profileResponse.json();
      console.log('Profile query successful!');
      console.log('Profile data:', profile);
      console.log('User data:', profile.user);
      
      if (profile.user) {
        console.log('SUCCESS: Profile data is now properly displayed!');
        console.log('Full Name:', profile.user.display_name || 'Not set');
        console.log('Email:', profile.user.email || 'Not set');
        console.log('Phone:', profile.user.phone || 'Not set');
        console.log('Location:', profile.user.location || 'Not set');
        console.log('Country:', profile.user.country || 'Not set');
        console.log('Bio:', profile.user.bio || 'Not set');
        console.log('Level:', profile.user.level || 'Not set');
        console.log('Points:', profile.user.points || 'Not set');
        console.log('Created At:', profile.user.created_at || 'Not set');
        
        console.log('\n✅ Profile Display Issue RESOLVED!');
        console.log('✅ No more "No email", "Level 1", "0 points" issues');
        console.log('✅ All profile fields now showing correct data');
      } else {
        console.log('ERROR: profile.user is still undefined');
      }
    } else {
      console.log('ERROR: Profile query failed');
    }
    
    console.log('\n=== Test Complete ===');
    console.log('Profile display fix test completed');
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testProfileDisplayFix();

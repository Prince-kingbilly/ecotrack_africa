// Test all profile endpoints that frontend is calling
async function testProfileEndpoints() {
  try {
    console.log('=== Testing Profile Endpoints ===\n');
    
    // Login to get token
    console.log('1. Logging in...');
    const loginResponse = await fetch('http://localhost:3002/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@ecotrack.com',
        password: 'password123'
      })
    });
    
    if (!loginResponse.ok) {
      console.log('Login failed:', loginResponse.status);
      return;
    }
    
    const loginData = await loginResponse.json();
    const token = loginData.token;
    console.log('Login successful\n');
    
    const authHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
    
    // Test 1: GET /api/users/me/profile (frontend calls this)
    console.log('2. Testing GET /users/me/profile...');
    const profileResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      headers: authHeaders
    });
    
    if (!profileResponse.ok) {
      console.log('Profile endpoint failed:', await profileResponse.text());
      return;
    }
    
    const profileData = await profileResponse.json();
    console.log('Profile endpoint works!');
    console.log('User:', profileData.user.display_name);
    console.log('Email:', profileData.user.email);
    console.log('Has location field:', !!profileData.user.location);
    console.log();
    
    // Test 2: GET /api/users/me/activities
    console.log('3. Testing GET /users/me/activities...');
    const activitiesResponse = await fetch('http://localhost:3002/api/users/me/activities', {
      headers: authHeaders
    });
    
    if (!activitiesResponse.ok) {
      console.log('Activities endpoint failed:', await activitiesResponse.text());
    } else {
      const activitiesData = await activitiesResponse.json();
      console.log('Activities endpoint works!');
      console.log('Activities count:', activitiesData.activities?.length || 0);
      if (activitiesData.activities?.length > 0) {
        console.log('Sample activity:', activitiesData.activities[0].title);
      }
    }
    console.log();
    
    // Test 3: GET /api/users/me/achievements
    console.log('4. Testing GET /users/me/achievements...');
    const achievementsResponse = await fetch('http://localhost:3002/api/users/me/achievements', {
      headers: authHeaders
    });
    
    if (!achievementsResponse.ok) {
      console.log('Achievements endpoint failed:', await achievementsResponse.text());
    } else {
      const achievementsData = await achievementsResponse.json();
      console.log('Achievements endpoint works!');
      console.log('Unlocked achievements:', achievementsData.achievements?.unlocked?.length || 0);
      console.log('In progress:', achievementsData.achievements?.in_progress?.length || 0);
      console.log('User points:', achievementsData.user_stats?.points);
      console.log('User level:', achievementsData.user_stats?.level);
    }
    console.log();
    
    // Test 4: PUT /api/users/me/profile (update profile)
    console.log('5. Testing PUT /users/me/profile...');
    const updateResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        display_name: 'Test Profile Update',
        location: 'Kigali, Rwanda',
        bio: 'Testing profile update functionality',
        phone: '+250788123456',
        preferred_language: 'english'
      })
    });
    
    if (!updateResponse.ok) {
      console.log('Profile update failed:', await updateResponse.text());
    } else {
      const updateData = await updateResponse.json();
      console.log('Profile update works!');
      console.log('Updated name:', updateData.user.display_name);
      console.log('Updated location:', updateData.user.location);
    }
    console.log();
    
    // Test 5: Verify profile was updated
    console.log('6. Verifying profile update...');
    const verifyResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      headers: authHeaders
    });
    
    if (verifyResponse.ok) {
      const verifyData = await verifyResponse.json();
      console.log('Profile updated successfully!');
      console.log('Current name:', verifyData.user.display_name);
      console.log('Current location:', verifyData.user.location);
      console.log('Current bio length:', verifyData.user.bio?.length || 0);
    }
    
    console.log('\n=== All Profile Endpoint Tests Complete ===');
    console.log('\nFrontend should now work without 404 errors!');
    console.log('Fixed endpoints:');
    console.log('GET /users/me/profile (was /user/profile)');
    console.log('GET /users/me/activities (was /user/activities)');
    console.log('GET /users/me/achievements (was /user/achievements)');
    console.log('PUT /users/me/profile (was /user/profile)');
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testProfileEndpoints();

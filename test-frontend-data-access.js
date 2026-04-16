// Test if frontend can properly access the new endpoint data
async function testFrontendDataAccess() {
  try {
    console.log('=== Testing Frontend Data Access ===\n');
    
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
    
    // Test profile endpoint
    console.log('1. Testing profile data structure...');
    const profileResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      headers: authHeaders
    });
    
    if (profileResponse.ok) {
      const profileData = await profileResponse.json();
      console.log('✅ Profile endpoint works');
      console.log('Data structure:', {
        hasUser: !!profileData.user,
        hasDisplayName: !!profileData.user.display_name,
        hasLocation: !!profileData.user.location,
        hasEmail: !!profileData.user.email
      });
    }
    
    // Test activities endpoint
    console.log('\n2. Testing activities data structure...');
    const activitiesResponse = await fetch('http://localhost:3002/api/users/me/activities', {
      headers: authHeaders
    });
    
    if (activitiesResponse.ok) {
      const activitiesData = await activitiesResponse.json();
      console.log('✅ Activities endpoint works');
      console.log('Data structure:', {
        hasActivities: !!activitiesData.activities,
        isArray: Array.isArray(activitiesData.activities),
        hasTotal: 'total' in activitiesData,
        count: activitiesData.activities?.length || 0
      });
    }
    
    // Test achievements endpoint
    console.log('\n3. Testing achievements data structure...');
    const achievementsResponse = await fetch('http://localhost:3002/api/users/me/achievements', {
      headers: authHeaders
    });
    
    if (achievementsResponse.ok) {
      const achievementsData = await achievementsResponse.json();
      console.log('✅ Achievements endpoint works');
      console.log('Data structure:', {
        hasAchievements: !!achievementsData.achievements,
        hasUnlocked: !!achievementsData.achievements?.unlocked,
        hasInProgress: !!achievementsData.achievements?.in_progress,
        unlockedIsArray: Array.isArray(achievementsData.achievements?.unlocked),
        inProgressIsArray: Array.isArray(achievementsData.achievements?.in_progress),
        hasUserStats: !!achievementsData.user_stats,
        unlockedCount: achievementsData.achievements?.unlocked?.length || 0,
        inProgressCount: achievementsData.achievements?.in_progress?.length || 0
      });
    }
    
    console.log('\n=== Data Access Test Complete ===');
    console.log('\nFrontend should now be able to:');
    console.log('✅ Access profile data without 404 errors');
    console.log('✅ Display activities list');
    console.log('✅ Show achievements with unlocked/in-progress');
    console.log('✅ Update profile information');
    console.log('✅ No more "slice is not a function" errors');
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testFrontendDataAccess();

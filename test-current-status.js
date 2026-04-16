// Test current status of all features
async function testCurrentStatus() {
  try {
    console.log('=== Testing Current Status ===\n');
    
    // Test 1: Check if backend is running
    console.log('1. Testing backend connection...');
    try {
      const healthResponse = await fetch('http://localhost:3002/api/health');
      if (healthResponse.ok) {
        console.log('Backend is running');
      } else {
        console.log('Backend health check failed:', healthResponse.status);
      }
    } catch (error) {
      console.log('Backend connection error:', error.message);
    }
    
    // Test 2: Login and get token
    console.log('\n2. Testing login...');
    const loginResponse = await fetch('http://localhost:3002/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@ecotrack.com',
        password: 'password123'
      })
    });
    
    if (!loginResponse.ok) {
      console.log('❌ Login failed');
      return;
    }
    
    const loginData = await loginResponse.json();
    const token = loginData.token;
    console.log('✅ Login successful');
    
    // Test 3: Get profile data
    console.log('\n3. Testing profile data...');
    const profileResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (profileResponse.ok) {
      const profile = await profileResponse.json();
      console.log('✅ Profile query successful');
      console.log('Profile data:', profile);
      
      if (profile.user) {
        console.log('✅ Profile user data exists');
        console.log('Name:', profile.user.display_name || 'Not set');
        console.log('Email:', profile.user.email || 'Not set');
        console.log('Phone:', profile.user.phone || 'Not set');
        console.log('Location:', profile.user.location || 'Not set');
        console.log('Country:', profile.user.country || 'Not set');
        console.log('Level:', profile.user.level || 'Not set');
        console.log('Points:', profile.user.points || 'Not set');
        console.log('Avatar:', profile.user.profile_image || 'Not set');
        
        if (profile.user.display_name && profile.user.email && profile.user.level && profile.user.points) {
          console.log('✅ SUCCESS: Profile data is working correctly!');
        } else {
          console.log('⚠️  WARNING: Some profile fields may still be empty');
        }
      } else {
        console.log('❌ ERROR: profile.user is undefined');
      }
    } else {
      console.log('❌ Profile query failed:', profileResponse.status);
    }
    
    // Test 4: Test avatar upload
    console.log('\n4. Testing avatar upload...');
    const mockImageFile = new File(['test-content'], 'avatar.jpg', { type: 'image/jpeg' });
    const formData = new FormData();
    formData.append('profile_image', mockImageFile);
    
    const uploadResponse = await fetch('http://localhost:3002/api/users/me/avatar/upload', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    
    console.log('Upload status:', uploadResponse.status);
    
    if (uploadResponse.ok) {
      const uploadResult = await uploadResponse.json();
      console.log('✅ Avatar upload successful');
      console.log('Upload result:', uploadResult);
    } else {
      const error = await uploadResponse.text();
      console.log('❌ Avatar upload failed:', error);
      console.log('Status:', uploadResponse.status);
    }
    
    console.log('\n=== Summary ===');
    console.log('Current status check completed');
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testCurrentStatus();

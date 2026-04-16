// Test the final fixed avatar upload functionality
async function testAvatarUploadFinal() {
  try {
    console.log('=== Testing Final Fixed Avatar Upload ===\n');
    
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
    
    // Test 1: Get current profile to see current avatar
    console.log('\n1. Testing current profile...');
    const profileResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (profileResponse.ok) {
      const profile = await profileResponse.json();
      console.log('Current avatar:', profile.user?.profile_image || 'No avatar');
    } else {
      console.log('Failed to get profile');
    }
    
    // Test 2: Test avatar upload with the corrected endpoint
    console.log('\n2. Testing avatar upload with corrected endpoint...');
    
    // Create a mock image file
    const mockImageFile = new File(['mock-image-content'], 'test-avatar.jpg', { type: 'image/jpeg' });
    
    const formData = new FormData();
    formData.append('profile_image', mockImageFile);
    
    console.log('Sending FormData to:', 'http://localhost:3002/api/users/me/avatar/upload');
    console.log('FormData entries:');
    for (let [key, value] of formData.entries()) {
      console.log(`  ${key}:`, value);
    }
    
    const uploadResponse = await fetch('http://localhost:3002/api/users/me/avatar/upload', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
        // Don't set Content-Type for FormData - browser does it automatically
      },
      body: formData
    });
    
    console.log('Upload status:', uploadResponse.status);
    console.log('Upload response headers:', uploadResponse.headers);
    
    if (uploadResponse.ok) {
      const uploadResult = await uploadResponse.json();
      console.log('Avatar upload successful!');
      console.log('Upload result:', uploadResult);
      console.log('New avatar URL:', uploadResult.profile_image);
      
      // Test 3: Verify avatar was updated
      console.log('\n3. Verifying avatar update...');
      const verifyResponse = await fetch('http://localhost:3002/api/users/me/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (verifyResponse.ok) {
        const verifyProfile = await verifyResponse.json();
        console.log('Verification successful!');
        console.log('Updated avatar:', verifyProfile.user?.profile_image);
        
        if (verifyProfile.user?.profile_image && verifyProfile.user.profile_image !== (profile.user?.profile_image || '')) {
          console.log('SUCCESS: Avatar upload working correctly!');
          console.log('File upload endpoint working');
          console.log('Profile image updated in database');
          console.log('Frontend can upload profile pictures');
          console.log('400 Bad Request error resolved!');
        } else {
          console.log('Avatar may not have updated');
        }
      } else {
        console.log('Verification failed');
      }
    } else {
      const error = await uploadResponse.text();
      console.log('Avatar upload failed:', error);
      console.log('Status:', uploadResponse.status);
      console.log('Status text:', uploadResponse.statusText);
    }
    
    console.log('\n=== Test Complete ===');
    console.log('Avatar upload functionality test completed');
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testAvatarUploadFinal();

// Final test to verify profile update works end-to-end
async function testFinalProfileFix() {
  try {
    console.log('=== Final Profile Fix Test ===\n');
    
    // Login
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
    const authHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
    
    // Get current profile
    console.log('1. Getting current profile...');
    const currentProfileResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      headers: authHeaders
    });
    
    if (!currentProfileResponse.ok) {
      console.log('❌ Failed to get current profile');
      return;
    }
    
    const currentProfile = await currentProfileResponse.json();
    console.log('✅ Current profile loaded');
    console.log('Current name:', currentProfile.user.display_name);
    console.log('Current location:', currentProfile.user.location);
    
    // Update profile with valid data
    console.log('\n2. Updating profile...');
    const updateResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        display_name: 'Updated User Name',
        location: 'Updated Location',
        bio: 'Updated bio for testing',
        phone: '+250788999999',
        preferred_language: 'english'
      })
    });
    
    console.log('Update status:', updateResponse.status);
    
    if (!updateResponse.ok) {
      const error = await updateResponse.text();
      console.log('❌ Update failed:', error);
      return;
    }
    
    const updateResult = await updateResponse.json();
    console.log('✅ Profile updated successfully!');
    console.log('Updated name:', updateResult.user.display_name);
    
    // Verify the update worked
    console.log('\n3. Verifying update...');
    const verifyResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      headers: authHeaders
    });
    
    if (verifyResponse.ok) {
      const verifyData = await verifyResponse.json();
      console.log('✅ Verification successful!');
      console.log('New name:', verifyData.user.display_name);
      console.log('New location:', verifyData.user.location);
      console.log('New bio length:', verifyData.user.bio?.length || 0);
      
      // Success criteria
      const isNameUpdated = verifyData.user.display_name === 'Updated User Name';
      const isLocationUpdated = verifyData.user.location === 'Updated Location';
      const isBioUpdated = verifyData.user.bio && verifyData.user.bio.includes('Updated bio');
      
      if (isNameUpdated && isLocationUpdated && isBioUpdated) {
        console.log('\n🎉 PROFILE UPDATE WORKING PERFECTLY!');
        console.log('✅ Name updated correctly');
        console.log('✅ Location updated correctly'); 
        console.log('✅ Bio updated correctly');
        console.log('✅ No validation errors');
        console.log('✅ Frontend should now work');
      } else {
        console.log('\n⚠️ Partial success - some fields may not have updated');
      }
    } else {
      console.log('❌ Verification failed');
    }
    
    console.log('\n=== Test Complete ===');
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testFinalProfileFix();

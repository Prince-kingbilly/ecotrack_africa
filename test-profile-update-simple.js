// Simple test of profile update endpoint
async function testProfileUpdate() {
  try {
    console.log('=== Testing Profile Update ===\n');
    
    // First login
    const loginResponse = await fetch('http://localhost:3002/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@ecotrack.com',
        password: 'password123'
      })
    });
    
    if (!loginResponse.ok) {
      console.log('❌ Login failed:', loginResponse.status);
      return;
    }
    
    const loginData = await loginResponse.json();
    const token = loginData.token;
    console.log('✅ Login successful\n');
    
    const authHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
    
    // Test profile update
    console.log('1. Testing profile update...');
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
    
    console.log('Status:', updateResponse.status);
    console.log('Headers:', updateResponse.headers);
    
    if (!updateResponse.ok) {
      const errorText = await updateResponse.text();
      console.log('❌ Profile update failed:', updateResponse.status);
      console.log('Error details:', errorText);
      
      // Try to parse error if it's JSON
      try {
        const errorJson = JSON.parse(errorText);
        console.log('Parsed error:', errorJson);
      } catch (e) {
        console.log('Raw error text:', errorText);
      }
    } else {
      const updateData = await updateResponse.json();
      console.log('✅ Profile update successful!');
      console.log('Updated name:', updateData.user?.display_name);
      console.log('Updated location:', updateData.user?.location);
      console.log('Updated bio length:', updateData.user?.bio?.length || 0);
    }
    
    // Test if profile was actually updated
    console.log('\n2. Verifying update...');
    const verifyResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      headers: authHeaders
    });
    
    if (verifyResponse.ok) {
      const verifyData = await verifyResponse.json();
      console.log('✅ Verification successful');
      console.log('Current name:', verifyData.user?.display_name);
      console.log('Current location:', verifyData.user?.location);
      console.log('Current bio:', verifyData.user?.bio?.substring(0, 50) + '...');
    } else {
      console.log('❌ Verification failed:', verifyResponse.status);
    }
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testProfileUpdate();

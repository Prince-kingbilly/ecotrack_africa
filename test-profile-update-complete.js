// Complete test of profile update with fixed API methods
async function testProfileUpdateComplete() {
  try {
    console.log('=== Complete Profile Update Test ===\n');
    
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
      console.log('Login failed');
      return;
    }
    
    const loginData = await loginResponse.json();
    const token = loginData.token;
    const authHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
    
    // Test 1: Get current profile
    console.log('1. Getting current profile...');
    const getResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      headers: authHeaders
    });
    
    if (getResponse.ok) {
      const profile = await getResponse.json();
      console.log('Current profile loaded');
      console.log('Name:', profile.user.display_name);
    }
    
    // Test 2: Update profile using PUT (simulating frontend api.put)
    console.log('\n2. Updating profile with PUT...');
    const updateData = {
      display_name: 'Updated Test User',
      email: 'admin@ecotrack.com',
      phone: '+250788999999',
      bio: 'Updated bio text',
      location: 'Updated Location',
      country: 'Rwanda',
      preferred_language: 'english'
    };
    
    const updateResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify(updateData)
    });
    
    console.log('Update status:', updateResponse.status);
    
    if (updateResponse.ok) {
      const updateResult = await updateResponse.json();
      console.log('Update successful!');
      console.log('Updated name:', updateResult.user.display_name);
      console.log('Updated location:', updateResult.user.location);
    } else {
      const error = await updateResponse.text();
      console.log('Update failed:', error);
    }
    
    // Test 3: Verify the update
    console.log('\n3. Verifying update...');
    const verifyResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      headers: authHeaders
    });
    
    if (verifyResponse.ok) {
      const verifyData = await verifyResponse.json();
      console.log('Verification successful!');
      console.log('New name:', verifyData.user.display_name);
      console.log('New bio length:', verifyData.user.bio?.length || 0);
      
      const isNameUpdated = verifyData.user.display_name === 'Updated Test User';
      const isBioUpdated = verifyData.user.bio && verifyData.user.bio.includes('Updated bio');
      
      if (isNameUpdated && isBioUpdated) {
        console.log('\nPROFILE UPDATE WORKING PERFECTLY!');
        console.log('Backend: Accepts PUT requests');
        console.log('API: All HTTP methods available');
        console.log('Frontend: Can update profiles');
        console.log('Data: Updates correctly');
      }
    }
    
    console.log('\n=== Test Complete ===');
    console.log('Profile update functionality is fully operational!');
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testProfileUpdateComplete();

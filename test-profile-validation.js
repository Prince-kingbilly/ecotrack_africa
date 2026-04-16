// Test profile update with different data scenarios
async function testProfileValidation() {
  try {
    console.log('=== Testing Profile Update Validation ===\n');
    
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
    
    // Test 1: Empty strings (might fail validation)
    console.log('1. Testing with empty strings...');
    const emptyResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        display_name: '',
        email: '',
        phone: '',
        bio: '',
        location: '',
        country: '',
        preferred_language: ''
      })
    });
    
    console.log('Empty strings status:', emptyResponse.status);
    if (!emptyResponse.ok) {
      const error = await emptyResponse.text();
      console.log('Empty strings error:', error);
    }
    
    // Test 2: Valid data
    console.log('\n2. Testing with valid data...');
    const validResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        display_name: 'Valid User Name',
        email: 'admin@ecotrack.com',
        phone: '+250788123456',
        bio: 'Valid bio text',
        location: 'Kigali, Rwanda',
        country: 'Rwanda',
        preferred_language: 'english'
      })
    });
    
    console.log('Valid data status:', validResponse.status);
    if (validResponse.ok) {
      const data = await validResponse.json();
      console.log('✅ Valid update successful');
    } else {
      const error = await validResponse.text();
      console.log('Valid data error:', error);
    }
    
    // Test 3: Missing required field
    console.log('\n3. Testing with missing display_name...');
    const missingResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        email: 'admin@ecotrack.com',
        phone: '+250788123456'
        // display_name missing
      })
    });
    
    console.log('Missing field status:', missingResponse.status);
    if (!missingResponse.ok) {
      const error = await missingResponse.text();
      console.log('Missing field error:', error);
    }
    
    // Test 4: Invalid phone number
    console.log('\n4. Testing with invalid phone...');
    const invalidPhoneResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        display_name: 'Test User',
        phone: 'invalid-phone',
        preferred_language: 'english'
      })
    });
    
    console.log('Invalid phone status:', invalidPhoneResponse.status);
    if (!invalidPhoneResponse.ok) {
      const error = await invalidPhoneResponse.text();
      console.log('Invalid phone error:', error);
    }
    
    console.log('\n=== Validation Tests Complete ===');
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testProfileValidation();

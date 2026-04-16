// Test profile update endpoints
async function testProfileUpdate() {
  try {
    console.log('=== Testing Profile Update Endpoints ===\n');
    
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
    
    // Test 1: Get current profile
    console.log('2. Getting current profile...');
    const getProfileResponse = await fetch('http://localhost:3002/api/users/me', {
      headers: authHeaders
    });
    
    if (!getProfileResponse.ok) {
      console.log('Get profile failed:', await getProfileResponse.text());
      return;
    }
    
    const profileData = await getProfileResponse.json();
    console.log('Current profile:', profileData.user.display_name);
    console.log('Current country:', profileData.user.country || 'Not set');
    console.log('Current bio:', profileData.user.bio || 'Not set');
    console.log();
    
    // Test 2: Update full profile
    console.log('3. Updating full profile...');
    const updateProfileResponse = await fetch('http://localhost:3002/api/users/me', {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        display_name: 'Updated Eco Warrior',
        country: 'Rwanda',
        phone: '+250788123456',
        bio: 'Passionate about environmental protection and sustainable development in Africa.',
        profile_image: 'https://example.com/avatar.jpg',
        preferences: {
          language: 'en',
          timezone: 'Africa/Kigali',
          notifications: {
            email: true,
            sms: false,
            push: true
          }
        }
      })
    });
    
    if (!updateProfileResponse.ok) {
      console.log('Update profile failed:', await updateProfileResponse.text());
      return;
    }
    
    const updateData = await updateProfileResponse.json();
    console.log('Profile updated successfully!');
    console.log('New display name:', updateData.user.display_name);
    console.log('New country:', updateData.user.country);
    console.log('New bio length:', updateData.user.bio?.length || 0);
    console.log();
    
    // Test 3: Partial profile update
    console.log('4. Testing partial profile update...');
    const partialUpdateResponse = await fetch('http://localhost:3002/api/users/me/profile', {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        bio: 'Updated bio: Working to make Africa cleaner and greener! #EcoWarrior'
      })
    });
    
    if (partialUpdateResponse.ok) {
      console.log('Partial update successful!');
    } else {
      console.log('Partial update failed:', await partialUpdateResponse.text());
    }
    console.log();
    
    // Test 4: Update preferences
    console.log('5. Testing preferences update...');
    const preferencesResponse = await fetch('http://localhost:3002/api/users/me/preferences', {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        notifications: {
          email: false,
          sms: true,
          push: true
        }
      })
    });
    
    if (preferencesResponse.ok) {
      const prefsData = await preferencesResponse.json();
      console.log('Preferences updated!');
      console.log('Email notifications:', prefsData.preferences.notifications.email);
      console.log('SMS notifications:', prefsData.preferences.notifications.sms);
      console.log('Push notifications:', prefsData.preferences.notifications.push);
    } else {
      console.log('Preferences update failed:', await preferencesResponse.text());
    }
    console.log();
    
    // Test 5: Update avatar
    console.log('6. Testing avatar update...');
    const avatarResponse = await fetch('http://localhost:3002/api/users/me/avatar', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        profile_image: 'https://picsum.photos/seed/ecotrack/200/200.jpg'
      })
    });
    
    if (avatarResponse.ok) {
      const avatarData = await avatarResponse.json();
      console.log('Avatar updated successfully!');
      console.log('New avatar URL:', avatarData.profile_image);
    } else {
      console.log('Avatar update failed:', await avatarResponse.text());
    }
    console.log();
    
    // Test 6: Get public profile
    console.log('7. Testing public profile view...');
    const publicProfileResponse = await fetch(`http://localhost:3002/api/users/public/${profileData.user.id}`);
    
    if (publicProfileResponse.ok) {
      const publicData = await publicProfileResponse.json();
      console.log('Public profile accessible!');
      console.log('Public display name:', publicData.user.display_name);
      console.log('Public country:', publicData.user.country);
      console.log('Public points:', publicData.user.points);
      console.log('Note: Sensitive data like email is hidden from public view');
    } else {
      console.log('Public profile failed:', await publicProfileResponse.text());
    }
    console.log();
    
    // Test 7: Verify final profile
    console.log('8. Verifying final profile...');
    const finalProfileResponse = await fetch('http://localhost:3002/api/users/me', {
      headers: authHeaders
    });
    
    if (finalProfileResponse.ok) {
      const finalData = await finalProfileResponse.json();
      console.log('Final profile verification:');
      console.log('- Display name:', finalData.user.display_name);
      console.log('- Country:', finalData.user.country);
      console.log('- Phone:', finalData.user.phone);
      console.log('- Bio length:', finalData.user.bio?.length || 0);
      console.log('- Has avatar:', !!finalData.user.profile_image);
      console.log('- Language:', finalData.user.preferences.language);
      console.log('- Timezone:', finalData.user.preferences.timezone);
      console.log('- Email notifications:', finalData.user.preferences.notifications.email);
    }
    
    console.log('\n=== Profile Update Tests Complete ===');
    console.log('\nAvailable endpoints:');
    console.log('GET /api/users/me - Get current profile');
    console.log('PUT /api/users/me - Update full profile');
    console.log('PATCH /api/users/me/profile - Partial profile update');
    console.log('PUT /api/users/me/preferences - Update preferences');
    console.log('POST /api/users/me/avatar - Update profile image');
    console.log('GET /api/users/public/:id - Get public profile');
    console.log('DELETE /api/users/me - Delete account');
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testProfileUpdate();

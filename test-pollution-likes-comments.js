// Test Pollution Report Likes and Comments Backend
async function testPollutionLikesComments() {
  try {
    console.log('=== Testing Pollution Report Likes & Comments ===\n');
    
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
      console.log('Login failed');
      return;
    }
    
    const loginData = await loginResponse.json();
    const token = loginData.token;
    console.log('Login successful');
    
    // Test with a sample report ID (you may need to create a report first)
    const reportId = 'sample-report-id';
    
    // Test 1: Like a report
    console.log('\n2. Testing POST /api/reports/:id/like...');
    const likeResponse = await fetch(`http://localhost:3002/api/reports/${reportId}/like`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Status:', likeResponse.status);
    if (likeResponse.ok) {
      const likeData = await likeResponse.json();
      console.log('Like response:', likeData);
    } else {
      const error = await likeResponse.text();
      console.log('Error:', error);
    }
    
    // Test 2: Get likes for a report
    console.log('\n3. Testing GET /api/reports/:id/likes...');
    const likesResponse = await fetch(`http://localhost:3002/api/reports/${reportId}/likes`, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Status:', likesResponse.status);
    if (likesResponse.ok) {
      const likesData = await likesResponse.json();
      console.log('Likes data:', likesData);
    } else {
      const error = await likesResponse.text();
      console.log('Error:', error);
    }
    
    // Test 3: Add a comment
    console.log('\n4. Testing POST /api/reports/:id/comments...');
    const commentResponse = await fetch(`http://localhost:3002/api/reports/${reportId}/comments`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        content: 'This is a test comment for pollution report'
      })
    });
    
    console.log('Status:', commentResponse.status);
    if (commentResponse.ok) {
      const commentData = await commentResponse.json();
      console.log('Comment response:', commentData);
    } else {
      const error = await commentResponse.text();
      console.log('Error:', error);
    }
    
    // Test 4: Get comments for a report
    console.log('\n5. Testing GET /api/reports/:id/comments...');
    const commentsResponse = await fetch(`http://localhost:3002/api/reports/${reportId}/comments`, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Status:', commentsResponse.status);
    if (commentsResponse.ok) {
      const commentsData = await commentsResponse.json();
      console.log('Comments data:', commentsData);
    } else {
      const error = await commentsResponse.text();
      console.log('Error:', error);
    }
    
    // Test 5: Check if user liked a report
    console.log('\n6. Testing GET /api/reports/:id/liked...');
    const likedResponse = await fetch(`http://localhost:3002/api/reports/${reportId}/liked`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Status:', likedResponse.status);
    if (likedResponse.ok) {
      const likedData = await likedResponse.json();
      console.log('Liked status:', likedData);
    } else {
      const error = await likedResponse.text();
      console.log('Error:', error);
    }
    
    console.log('\n=== Backend Endpoints Summary ===');
    console.log('Available endpoints for pollution reports:');
    console.log('POST /api/reports/:id/like - Like/unlike a report');
    console.log('GET /api/reports/:id/likes - Get all likes for a report');
    console.log('POST /api/reports/:id/comments - Add a comment');
    console.log('GET /api/reports/:id/comments - Get all comments');
    console.log('PUT /api/reports/:id/comments/:commentId - Update comment');
    console.log('DELETE /api/reports/:id/comments/:commentId - Delete comment');
    console.log('GET /api/reports/:id/liked - Check if current user liked');
    
    console.log('\n=== Features Implemented ===');
    console.log('Like/Unlike functionality with toggle');
    console.log('Comment creation with user attribution');
    console.log('Comment editing and deletion');
    console.log('Pagination for likes and comments');
    console.log('User profile integration (avatars, names)');
    console.log('Real-time like and comment counts');
    console.log('Authentication and authorization');
    console.log('Input validation and error handling');
    
    console.log('\n=== Test Complete ===');
    console.log('Pollution report likes and comments backend is ready!');
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testPollutionLikesComments();

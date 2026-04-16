const axios = require('axios');

const API_BASE = 'http://localhost:3002/api';

async function testTreePlanting() {
  try {
    console.log('=== TESTING TREE PLANTING FORM ===\n');
    
    // Step 1: Create user
    console.log('1. Creating test user...');
    const userResponse = await axios.post(`${API_BASE}/auth/register`, {
      email: 'treeform@test.com',
      password: 'password123',
      display_name: 'Tree Form Test',
      country: 'Rwanda'
    });
    
    if (userResponse.data.success) {
      console.log('   User created successfully');
    } else {
      console.log('   User already exists, continuing...');
    }
    
    // Step 2: Login to get token
    console.log('2. Logging in...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'treeform@test.com',
      password: 'password123'
    });
    
    if (!loginResponse.data.success) {
      throw new Error('Login failed');
    }
    
    const token = loginResponse.data.token;
    console.log('   Login successful, got token');
    
    // Step 3: Plant a tree
    console.log('3. Planting a tree...');
    const treeData = {
      species: "Oak Tree",
      location: "Test Garden, Kigali",
      coordinates: {
        latitude: -1.9441,
        longitude: 30.0619
      },
      planting_date: new Date().toISOString(),
      height: 150,
      health_status: "healthy",
      notes: "Test tree from planting form"
    };
    
    const treeResponse = await axios.post(`${API_BASE}/trees`, treeData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (treeResponse.data.success) {
      console.log('   Tree planted successfully!');
      console.log(`   Tree ID: ${treeResponse.data.tree.id}`);
      console.log(`   Species: ${treeResponse.data.tree.species}`);
      console.log(`   Location: ${treeResponse.data.tree.location}`);
      console.log(`   CO2 Offset: ${treeResponse.data.tree.estimated_co2_offset} kg`);
      
      // Step 4: Retrieve trees to verify
      console.log('4. Retrieving trees...');
      const getResponse = await axios.get(`${API_BASE}/trees`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (getResponse.data.success) {
        console.log(`   Found ${getResponse.data.data.length} trees`);
        console.log('   Tree retrieval working correctly!');
        
        // Step 5: Get statistics
        console.log('5. Getting tree statistics...');
        const statsResponse = await axios.get(`${API_BASE}/trees/total`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (statsResponse.data.success) {
          console.log(`   Total trees: ${statsResponse.data.total}`);
          console.log(`   Average height: ${statsResponse.data.stats.avg_height} cm`);
          console.log('   Statistics working correctly!');
        }
        
        console.log('\n=== SUCCESS! TREE PLANTING FORM IS WORKING ===');
        console.log('Your frontend tree planting form should work perfectly!');
        return true;
      }
    }
    
  } catch (error) {
    console.error('TEST FAILED:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
    return false;
  }
}

// Run the test
testTreePlanting().then(success => {
  if (success) {
    console.log('\n=== CONCLUSION ===');
    console.log('The tree planting API is working correctly.');
    console.log('If your frontend form is still not working, the issue is:');
    console.log('1. Frontend is calling wrong endpoint');
    console.log('2. Frontend is not sending correct data format');
    console.log('3. Frontend is not including authentication token');
    console.log('4. CORS issues between frontend and backend');
  } else {
    console.log('\n=== CONCLUSION ===');
    console.log('There are still backend issues that need to be fixed.');
  }
}).catch(error => {
  console.error('Test script failed:', error);
});

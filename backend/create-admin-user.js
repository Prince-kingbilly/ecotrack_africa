const http = require('http');

async function createAdmin() {
  try {
    console.log('=== Creating Admin User ===\n');
    
    // Admin user data
    const adminData = {
      email: 'admin@ecotrack.com',
      password: 'admin123',
      display_name: 'System Administrator'
    };
    
    console.log('1. Creating admin user...');
    console.log('   Email:', adminData.email);
    console.log('   Password:', adminData.password);
    console.log('   Display Name:', adminData.display_name);
    
    // Create admin user
    const options = {
      hostname: 'localhost',
      port: 3002,
      path: '/api/create-admin',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    };
    
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        console.log('\n2. Server Response:');
        console.log('   Status:', res.statusCode);
        try {
          const response = JSON.parse(body);
          if (response.success) {
            console.log('   ✅ Admin user created successfully!');
            console.log('   Admin ID:', response.admin.id);
            console.log('   Admin Email:', response.admin.email);
            console.log('   Admin Role:', response.admin.role);
            
            console.log('\n=== Admin Login Credentials ===');
            console.log('Email:', adminData.email);
            console.log('Password:', adminData.password);
            console.log('\nYou can now login with these credentials!');
          } else {
            console.log('   ❌ Failed to create admin:', response.error);
          }
        } catch (e) {
          console.log('   ❌ Invalid response:', body);
        }
      });
    });
    
    req.on('error', (error) => {
      console.error('❌ Request failed:', error.message);
      console.log('   Make sure to start the server first: npm run dev');
    });
    
    req.write(JSON.stringify(adminData));
    req.end();
    
  } catch (error) {
    console.error('❌ Script failed:', error.message);
  }
}

// Run the admin creation
createAdmin();

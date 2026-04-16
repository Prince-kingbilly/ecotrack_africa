const http = require('http');

async function testLeaderboard() {
  console.log('Testing leaderboard endpoint...');
  
  try {
    const options = {
      hostname: 'localhost',
      port: 3002,
      path: '/api/trees/leaderboard-public',
      method: 'GET'
    };
    
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('Response:', body);
        try {
          const data = JSON.parse(body);
          console.log('Parsed data:', JSON.stringify(data, null, 2));
        } catch (e) {
          console.log('Failed to parse JSON:', e.message);
        }
      });
    });
    
    req.on('error', (error) => {
      console.error('Request error:', error.message);
    });
    
    req.end();
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testLeaderboard();

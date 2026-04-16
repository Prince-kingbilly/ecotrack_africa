// Test what URL is being used
console.log('=== API URL Debug ===');
console.log('VITE_API_URL:', import.meta.env.VITE_API_URL);
console.log('API_BASE:', 'http://localhost:3002/api');

// Test both URLs
fetch('http://localhost:3002/api/health')
  .then(r => r.json())
  .then(d => console.log('✅ Port 3002 works:', d))
  .catch(e => console.log('❌ Port 3002 error:', e.message));

fetch('http://localhost:3001/api/health')
  .then(r => r.json())
  .then(d => console.log('✅ Port 3001 works:', d))
  .catch(e => console.log('❌ Port 3001 error:', e.message));

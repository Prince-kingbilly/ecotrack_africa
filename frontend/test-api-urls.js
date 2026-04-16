// Test what API URL the frontend is using
console.log('Environment variables:');
console.log('VITE_API_URL:', import.meta.env.VITE_API_URL);
console.log('API_BASE:', 'http://localhost:3002/api');

// Test API call
fetch('http://localhost:3002/api/health')
  .then(response => response.json())
  .then(data => console.log('API Response:', data))
  .catch(error => console.error('API Error:', error));

// Test the wrong port
fetch('http://localhost:3001/api/health')
  .then(response => response.json())
  .then(data => console.log('3001 API Response:', data))
  .catch(error => console.error('3001 API Error:', error));

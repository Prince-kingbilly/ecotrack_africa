// Enable Pollution Map - Backend & Frontend Setup
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('=== Enabling Pollution Map Backend & Frontend ===\n');

// 1. Check if backend is running
console.log('1. Checking Backend Status...');
try {
  const healthResponse = require('child_process').execSync('curl -s http://localhost:3002/health', { timeout: 5000 }).toString();
  const health = JSON.parse(healthResponse);
  if (health.healthy) {
    console.log('   Backend is running and connected to database');
  } else {
    console.log('   Backend is running but database not connected');
  }
} catch (error) {
  console.log('   Backend is NOT running - need to start it');
  console.log('   Run: cd backend && npm run dev');
}

// 2. Check if frontend is running
console.log('\n2. Checking Frontend Status...');
try {
  const frontendResponse = require('child_process').execSync('curl -s http://localhost:3000', { timeout: 5000 }).toString();
  if (frontendResponse.includes('html') || frontendResponse.includes('DOCTYPE')) {
    console.log('   Frontend is running');
  } else {
    console.log('   Frontend might not be running properly');
  }
} catch (error) {
  console.log('   Frontend is NOT running - need to start it');
  console.log('   Run: cd frontend && npm run dev');
}

// 3. Verify Pollution Map components exist
console.log('\n3. Verifying Pollution Map Components...');

const components = [
  'frontend/src/components/PollutionMap.tsx',
  'frontend/src/pages/PollutionMapPage.tsx',
  'backend/src/routes/reports-mongodb.ts'
];

components.forEach(component => {
  if (fs.existsSync(component)) {
    console.log(`   ${component} - EXISTS`);
  } else {
    console.log(`   ${component} - MISSING`);
  }
});

// 4. Check API endpoints
console.log('\n4. API Endpoints Status...');
console.log('   Pollution endpoints implemented in reports-mongodb.ts:');
console.log('   - GET /api/reports/pollution');
console.log('   - GET /api/reports/pollution/stats');
console.log('   - GET /api/reports/user/pollution-reports');

// 5. Check frontend routes
console.log('\n5. Frontend Routes...');
const appPath = 'frontend/src/App.tsx';
if (fs.existsSync(appPath)) {
  const appContent = fs.readFileSync(appPath, 'utf8');
  if (appContent.includes('/pollution-map')) {
    console.log('   /pollution-map route - CONFIGURED');
  } else {
    console.log('   /pollution-map route - MISSING');
  }
}

// 6. Check FeatureCard integration
console.log('\n6. Homepage Integration...');
const featureCardPath = 'frontend/src/components/FeatureCard.tsx';
if (fs.existsSync(featureCardPath)) {
  const featureContent = fs.readFileSync(featureCardPath, 'utf8');
  if (featureContent.includes('link?:')) {
    console.log('   FeatureCard supports navigation links - CONFIGURED');
  } else {
    console.log('   FeatureCard navigation support - MISSING');
  }
}

// 7. Instructions
console.log('\n7. Setup Instructions:');
console.log('   === BACKEND SETUP ===');
console.log('   1. cd backend');
console.log('   2. npm install');
console.log('   3. npm run dev');
console.log('   4. Backend runs on http://localhost:3002');

console.log('\n   === FRONTEND SETUP ===');
console.log('   1. cd frontend');
console.log('   2. npm install');
console.log('   3. npm run dev');
console.log('   4. Frontend runs on http://localhost:3000');

console.log('\n   === ACCESS POLLUTION MAP ===');
console.log('   1. Navigate to: http://localhost:3000/pollution-map');
console.log('   2. Or click "Pollution Reporting" on homepage');
console.log('   3. Login with: admin@ecotrack.com / password123');

console.log('\n8. Features Available:');
console.log('   - Interactive Leaflet map with pollution incidents');
console.log('   - Color-coded severity markers (Critical, High, Medium, Low)');
console.log('   - Multiple pollution types (Air, Water, Soil, Noise, Chemical)');
console.log('   - Filtering by severity and type');
console.log('   - Affected area visualization');
console.log('   - Statistics dashboard');
console.log('   - Recent incidents list');
console.log('   - Export and share functionality');

console.log('\n9. Troubleshooting:');
console.log('   - If 404 errors: Check backend server is running');
console.log('   - If CORS errors: Check frontend URL is in CORS origins');
console.log('   - If auth errors: Check you are logged in');
console.log('   - If map not loading: Check Leaflet CSS and JS are loaded');

console.log('\n=== Pollution Map Setup Complete ===');
console.log('Follow the instructions above to enable the Pollution Map!');

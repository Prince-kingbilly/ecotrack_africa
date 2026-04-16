// Test report creation with correct severity format
async function testSeverityFix() {
  try {
    console.log('🧪 Testing severity fix...');
    
    // First, login to get a fresh token
    const loginResponse = await fetch('http://localhost:3002/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@ecotrack.com',
        password: 'password123'
      })
    });
    
    const loginData = await loginResponse.json();
    if (!loginResponse.ok) {
      throw new Error('Login failed');
    }
    
    const token = loginData.token;
    console.log('✅ Login successful');
    
    // Test report creation with different severity levels
    const severityLevels = ['Low', 'Medium', 'High', 'Critical'];
    
    for (const severity of severityLevels) {
      console.log(`\n🧪 Testing severity: ${severity}`);
      
      const reportData = {
        type: 'waste',
        title: `Test Report - ${severity} Severity`,
        description: `Testing ${severity} severity level validation`,
        location: 'Kigali, Rwanda',
        country: 'Rwanda',
        severity: severity, // Capitalized severity
        images: [],
        category: 'plastic',
        tags: ['test', severity.toLowerCase()]
      };

      const response = await fetch('http://localhost:3002/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(reportData)
      });

      const result = await response.json();
      console.log(`📝 ${severity} - Status:`, response.status);
      
      if (response.ok) {
        console.log(`✅ ${severity} severity - Report created successfully!`);
        console.log(`📊 Report ID:`, result.report.id);
      } else {
        console.log(`❌ ${severity} severity - Failed:`, result);
      }
    }
    
    // Check all reports in admin dashboard
    console.log('\n🔍 Checking admin dashboard...');
    const adminResponse = await fetch('http://localhost:3002/api/admin/reports', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const adminResult = await adminResponse.json();
    console.log('📊 Total reports in admin:', adminResult.total);
    
    console.log('\n📋 Reports by severity:');
    const severityCounts = {};
    adminResult.data.forEach(report => {
      const severity = report.severity;
      severityCounts[severity] = (severityCounts[severity] || 0) + 1;
    });
    
    Object.entries(severityCounts).forEach(([severity, count]) => {
      console.log(`  ${severity}: ${count} reports`);
    });
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testSeverityFix();

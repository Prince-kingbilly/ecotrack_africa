// Create sample recent activity data that matches the UI design
const mongoose = require('mongoose');
const Report = require('./backend/src/models/Report').Report;
const User = require('./backend/src/models/User').User;

async function createSampleRecentActivity() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/ecotrack_africa');
    console.log('Connected to MongoDB');

    // Find or create a sample user
    let sampleUser = await User.findOne({ email: 'sample.user@ecotrack.com' });
    if (!sampleUser) {
      sampleUser = await User.create({
        display_name: 'Sample User',
        email: 'sample.user@ecotrack.com',
        role: 'citizen'
      });
      console.log('Created sample user');
    }

    // Sample reports matching the UI design
    const sampleReports = [
      {
        user_id: sampleUser._id,
        type: 'waste',
        title: 'Plastic waste accumulation',
        description: 'Large pile of plastic bottles and packaging materials near market area',
        location: 'Kigali, Rwanda',
        country: 'Rwanda',
        severity: 'High',
        status: 'Open',
        coordinates: {
          latitude: -1.9536,
          longitude: 30.0605
        },
        category: 'plastic',
        tags: ['plastic', 'market', 'recyclable'],
        images: [{
          url: 'https://example.com/waste1.jpg',
          caption: 'Plastic waste pile'
        }],
        createdAt: new Date(Date.now() - (2 * 60 * 60 * 1000)) // 2 hours ago
      },
      {
        user_id: sampleUser._id,
        type: 'air',
        title: 'Industrial smoke emission',
        description: 'Heavy smoke coming from factory affecting nearby residential area',
        location: 'Nairobi, Kenya',
        country: 'Kenya',
        severity: 'Medium',
        status: 'Investigating',
        coordinates: {
          latitude: -1.2921,
          longitude: 36.8219
        },
        category: 'industrial',
        tags: ['smoke', 'factory', 'air_quality'],
        createdAt: new Date(Date.now() - (5 * 60 * 60 * 1000)) // 5 hours ago
      },
      {
        user_id: sampleUser._id,
        type: 'deforestation',
        title: 'Community tree planting initiative',
        description: 'Successfully planted 50 indigenous trees as part of reforestation effort',
        location: 'Accra, Ghana',
        country: 'Ghana',
        severity: 'Low',
        status: 'Verified',
        coordinates: {
          latitude: 5.6037,
          longitude: -0.1870
        },
        category: 'reforestation',
        tags: ['trees', 'planting', 'community'],
        images: [{
          url: 'https://example.com/trees1.jpg',
          caption: 'Newly planted trees'
        }],
        createdAt: new Date(Date.now() - (24 * 60 * 60 * 1000)) // 1 day ago
      },
      {
        user_id: sampleUser._id,
        type: 'waste',
        title: 'Electronic waste collection',
        description: 'Old electronic devices and batteries collected for proper disposal',
        location: 'Lagos, Nigeria',
        country: 'Nigeria',
        severity: 'Medium',
        status: 'Resolved',
        coordinates: {
          latitude: 6.5244,
          longitude: 3.3792
        },
        category: 'electronic',
        tags: ['e-waste', 'electronics', 'disposal'],
        createdAt: new Date(Date.now() - (24 * 60 * 60 * 1000)) // 1 day ago
      },
      {
        user_id: sampleUser._id,
        type: 'water',
        title: 'Water pollution near bridge',
        description: 'Discoloration and debris noticed in river water near main bridge',
        location: 'Dar es Salaam, Tanzania',
        country: 'Tanzania',
        severity: 'High',
        status: 'Open',
        coordinates: {
          latitude: -6.7924,
          longitude: 39.2083
        },
        category: 'chemical',
        tags: ['water', 'pollution', 'river'],
        images: [{
          url: 'https://example.com/water1.jpg',
          caption: 'Polluted river water'
        }],
        createdAt: new Date(Date.now() - (48 * 60 * 60 * 1000)) // 2 days ago
      },
      {
        user_id: sampleUser._id,
        type: 'noise',
        title: 'Construction noise disturbance',
        description: 'Late night construction causing noise pollution in residential area',
        location: 'Kampala, Uganda',
        country: 'Uganda',
        severity: 'Medium',
        status: 'Investigating',
        coordinates: {
          latitude: 0.3476,
          longitude: 32.5825
        },
        category: 'construction',
        tags: ['noise', 'construction', 'night'],
        createdAt: new Date(Date.now() - (72 * 60 * 60 * 1000)) // 3 days ago
      },
      {
        user_id: sampleUser._id,
        type: 'waste',
        title: 'Organic waste composting site',
        description: 'Community composting initiative for organic household waste',
        location: 'Addis Ababa, Ethiopia',
        country: 'Ethiopia',
        severity: 'Low',
        status: 'Verified',
        coordinates: {
          latitude: 9.1450,
          longitude: 40.4897
        },
        category: 'organic',
        tags: ['composting', 'organic', 'community'],
        createdAt: new Date(Date.now() - (96 * 60 * 60 * 1000)) // 4 days ago
      },
      {
        user_id: sampleUser._id,
        type: 'air',
        title: 'Vehicle emissions hotspot',
        description: 'High traffic area with significant vehicle exhaust emissions',
        location: 'Johannesburg, South Africa',
        country: 'South Africa',
        severity: 'Medium',
        status: 'Open',
        coordinates: {
          latitude: -26.2041,
          longitude: 28.0473
        },
        category: 'vehicle',
        tags: ['emissions', 'traffic', 'air_quality'],
        createdAt: new Date(Date.now() - (120 * 60 * 60 * 1000)) // 5 days ago
      }
    ];

    // Clear existing sample reports (optional)
    await Report.deleteMany({ user_id: sampleUser._id });
    console.log('Cleared existing sample reports');

    // Insert sample reports
    const insertedReports = await Report.insertMany(sampleReports);
    console.log(`Created ${insertedReports.length} sample recent activity reports`);

    // Display created reports
    insertedReports.forEach((report, index) => {
      const timeAgo = getTimeAgo(report.createdAt);
      console.log(`${index + 1}. ${report.type.toUpperCase()} - ${report.title}`);
      console.log(`   Status: ${report.status} | Severity: ${report.severity}`);
      console.log(`   Location: ${report.location}`);
      console.log(`   Time: ${timeAgo}`);
      console.log('');
    });

    console.log('Sample recent activity data created successfully!');
    console.log('Now you can test the endpoint with: node test-recent-activity.js');
    
  } catch (error) {
    console.error('Error creating sample data:', error);
  } finally {
    await mongoose.disconnect();
  }
}

function getTimeAgo(date) {
  const now = new Date();
  const created = new Date(date);
  const diffMs = now.getTime() - created.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffHours < 1) {
    return 'Just now';
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  } else if (diffDays < 7) {
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  } else {
    return created.toLocaleDateString();
  }
}

createSampleRecentActivity();

// Create sample waste bin data for testing
const mongoose = require('mongoose');
const WasteBin = require('./backend/src/models/WasteBin').WasteBin;

async function createSampleWasteBins() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/ecotrack_africa');
    console.log('Connected to MongoDB');

    // Sample waste bin data for Kigali, Rwanda
    const sampleBins = [
      {
        name: 'Kigali City Center Recycling Bin',
        location: 'City Center, Kigali',
        country: 'Rwanda',
        coordinates: {
          latitude: -1.9536,
          longitude: 30.0605
        },
        type: 'recycling',
        capacity: 100,
        current_fill: 45,
        status: 'active',
        description: 'Main recycling bin in city center area'
      },
      {
        name: 'Nyabugogo Market Waste Collection',
        location: 'Nyabugogo Market, Kigali',
        country: 'Rwanda',
        coordinates: {
          latitude: -1.9441,
          longitude: 30.0588
        },
        type: 'general',
        capacity: 100,
        current_fill: 78,
        status: 'active',
        description: 'General waste collection for market area'
      },
      {
        name: 'Kigali Heights Organic Waste',
        location: 'Kigali Heights, Kigali',
        country: 'Rwanda',
        coordinates: {
          latitude: -1.9357,
          longitude: 30.0822
        },
        type: 'organic',
        capacity: 100,
        current_fill: 32,
        status: 'active',
        description: 'Organic waste collection for restaurants and food vendors'
      },
      {
        name: 'Remera Electronic Waste Center',
        location: 'Remera, Kigali',
        country: 'Rwanda',
        coordinates: {
          latitude: -1.9251,
          longitude: 30.0983
        },
        type: 'electronic',
        capacity: 100,
        current_fill: 15,
        status: 'active',
        description: 'Specialized electronic waste collection point'
      },
      {
        name: 'Kimironko Hazardous Waste Point',
        location: 'Kimironko, Kigali',
        country: 'Rwanda',
        coordinates: {
          latitude: -1.9484,
          longitude: 30.1115
        },
        type: 'hazardous',
        capacity: 100,
        current_fill: 8,
        status: 'active',
        description: 'Hazardous waste collection point with special handling'
      },
      {
        name: 'Kacyiru General Waste Bin',
        location: 'Kacyiru, Kigali',
        country: 'Rwanda',
        coordinates: {
          latitude: -1.9362,
          longitude: 30.1304
        },
        type: 'general',
        capacity: 100,
        current_fill: 92,
        status: 'full',
        description: 'General waste bin - currently at full capacity'
      },
      {
        name: 'Nyarugenge Recycling Station',
        location: 'Nyarugenge, Kigali',
        country: 'Rwanda',
        coordinates: {
          latitude: -1.9536,
          longitude: 30.0605
        },
        type: 'recycling',
        capacity: 100,
        current_fill: 56,
        status: 'active',
        description: 'Community recycling station'
      },
      {
        name: 'Gikondo Waste Collection Point',
        location: 'Gikondo, Kigali',
        country: 'Rwanda',
        coordinates: {
          latitude: -1.9891,
          longitude: 30.0734
        },
        type: 'general',
        capacity: 100,
        current_fill: 23,
        status: 'active',
        description: 'Waste collection for residential area'
      }
    ];

    // Clear existing bins
    await WasteBin.deleteMany({});
    console.log('Cleared existing waste bins');

    // Insert sample bins
    const insertedBins = await WasteBin.insertMany(sampleBins);
    console.log(`Created ${insertedBins.length} sample waste bins`);

    // Display created bins
    insertedBins.forEach((bin, index) => {
      console.log(`${index + 1}. ${bin.name} (${bin.type}) - ${bin.location}`);
      console.log(`   Fill level: ${bin.current_fill}% | Status: ${bin.status}`);
      console.log(`   Coordinates: ${bin.coordinates.latitude}, ${bin.coordinates.longitude}`);
    });

    console.log('\nSample waste bins created successfully!');
    
  } catch (error) {
    console.error('Error creating sample waste bins:', error);
  } finally {
    await mongoose.disconnect();
  }
}

createSampleWasteBins();

const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecotrack_africa';

async function migrateToMongoDB() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    
    console.log('✅ Connected to MongoDB for migration');
    
    // Import models
    const { 
      User, 
      Organization, 
      Report, 
      Tree, 
      TreeGrowth, 
      Competition, 
      CompetitionEntry,
      PollutionReport,
      PollutionAlert,
      Reward,
      Badge,
      UserBadge,
      Notification,
      Country,
      Language
    } = require('../models');
    
    // Insert default countries
    const countries = [
      {
        name: 'Rwanda',
        code: 'RW',
        flag: '🇷🇼',
        currency: 'RWF',
        timezone: 'Africa/Kigali',
        default_language: 'en',
        is_active: true,
        config: {
          features: {
            waste_management: true,
            tree_planting: true,
            pollution_reporting: true,
            competitions: true,
            rewards: true,
            notifications: true
          },
          regulations: {
            max_co2_per_tree: 50,
            required_verification: true,
            reporting_deadline_hours: 24
          },
          services: {
            emergency_number: '112',
            police_number: '113',
            ambulance_number: '912',
            fire_number: '111',
            environmental_hotline: '3333',
            waste_management: '3000',
            forestry_department: '788'
          },
          localization: {
            date_format: 'DD/MM/YYYY',
            time_format: '24h',
            currency_symbol: 'RF',
            distance_unit: 'km'
          }
        },
        supported_languages: [
          { code: 'en', name: 'English', flag: '🇬🇧', is_default: true },
          { code: 'rw', name: 'Kinyarwanda', flag: '🇷🇼', is_default: false },
          { code: 'fr', name: 'Français', flag: '🇫🇷', is_default: false }
        ]
      },
      {
        name: 'Kenya',
        code: 'KE',
        flag: '🇰🇪',
        currency: 'KES',
        timezone: 'Africa/Nairobi',
        default_language: 'en',
        is_active: true,
        config: {
          features: {
            waste_management: true,
            tree_planting: true,
            pollution_reporting: true,
            competitions: true,
            rewards: true,
            notifications: true
          },
          regulations: {
            max_co2_per_tree: 50,
            required_verification: true,
            reporting_deadline_hours: 24
          },
          services: {
            emergency_number: '999',
            police_number: '999',
            ambulance_number: '999',
            fire_number: '999',
            environmental_hotline: '0800 724 365',
            waste_management: '0706 999 000',
            forestry_department: '+254 20 274 3000'
          },
          localization: {
            date_format: 'DD/MM/YYYY',
            time_format: '24h',
            currency_symbol: 'KSh',
            distance_unit: 'km'
          }
        },
        supported_languages: [
          { code: 'en', name: 'English', flag: '🇬🇧', is_default: true },
          { code: 'sw', name: 'Kiswahili', flag: '🇰🇪', is_default: false }
        ]
      },
      {
        name: 'Uganda',
        code: 'UG',
        flag: '🇺🇬',
        currency: 'UGX',
        timezone: 'Africa/Kampala',
        default_language: 'en',
        is_active: true,
        config: {
          features: {
            waste_management: true,
            tree_planting: true,
            pollution_reporting: true,
            competitions: true,
            rewards: true,
            notifications: true
          },
          regulations: {
            max_co2_per_tree: 50,
            required_verification: true,
            reporting_deadline_hours: 24
          },
          services: {
            emergency_number: '999',
            police_number: '999',
            ambulance_number: '999',
            fire_number: '999',
            environmental_hotline: '0800 123 456',
            waste_management: '0800 123 456',
            forestry_department: '+256 414 236 923'
          },
          localization: {
            date_format: 'DD/MM/YYYY',
            time_format: '24h',
            currency_symbol: 'UGX',
            distance_unit: 'km'
          }
        },
        supported_languages: [
          { code: 'en', name: 'English', flag: '🇬🇧', is_default: true },
          { code: 'sw', name: 'Kiswahili', flag: '🇰🇪', is_default: false }
        ]
      }
    ];
    
    // Insert countries
    for (const countryData of countries) {
      const existingCountry = await Country.findOne({ code: countryData.code });
      if (!existingCountry) {
        await Country.create(countryData);
        console.log(`✅ Created country: ${countryData.name}`);
      }
    }
    
    // Insert default languages
    const languages = [
      {
        code: 'en',
        name: 'English',
        flag: '🇬🇧',
        is_active: true,
        is_rtl: false,
        supported_countries: ['RW', 'KE', 'UG', 'TZ', 'NG', 'ZA'],
        fallback_language: 'en'
      },
      {
        code: 'rw',
        name: 'Kinyarwanda',
        flag: '🇷🇼',
        is_active: true,
        is_rtl: false,
        supported_countries: ['RW'],
        fallback_language: 'en'
      },
      {
        code: 'sw',
        name: 'Kiswahili',
        flag: '🇰🇪',
        is_active: true,
        is_rtl: false,
        supported_countries: ['KE', 'UG', 'TZ'],
        fallback_language: 'en'
      },
      {
        code: 'fr',
        name: 'Français',
        flag: '🇫🇷',
        is_active: true,
        is_rtl: false,
        supported_countries: ['RW', 'NG'],
        fallback_language: 'en'
      }
    ];
    
    // Insert languages
    for (const langData of languages) {
      const existingLang = await Language.findOne({ code: langData.code });
      if (!existingLang) {
        await Language.create(langData);
        console.log(`✅ Created language: ${langData.name}`);
      }
    }
    
    // Insert default badges
    const badges = [
      {
        name: 'First Report',
        description: 'Submitted your first environmental report',
        icon: 'flag',
        category: 'achievement',
        points_value: 50,
        requirements: 'Submit first report',
        is_active: true,
        rarity: 'common'
      },
      {
        name: 'Tree Hugger',
        description: 'Planted 10 trees',
        icon: 'tree',
        category: 'milestone',
        points_value: 200,
        requirements: 'Plant 10 trees',
        is_active: true,
        rarity: 'common'
      },
      {
        name: 'Waste Warrior',
        description: 'Cleaned up 50 waste reports',
        icon: 'factory',
        category: 'milestone',
        points_value: 300,
        requirements: 'Clean up 50 waste reports',
        is_active: true,
        rarity: 'uncommon'
      },
      {
        name: 'Eco Champion',
        description: 'Reached level 15',
        icon: 'trophy',
        category: 'milestone',
        points_value: 500,
        requirements: 'Reach level 15',
        is_active: true,
        rarity: 'rare'
      },
      {
        name: 'Environmental Guardian',
        description: 'Contributed to 100 verified reports',
        icon: 'shield',
        category: 'achievement',
        points_value: 1000,
        requirements: '100 verified reports',
        is_active: true,
        rarity: 'legendary'
      }
    ];
    
    // Insert badges
    for (const badgeData of badges) {
      const existingBadge = await Badge.findOne({ name: badgeData.name });
      if (!existingBadge) {
        await Badge.create(badgeData);
        console.log(`✅ Created badge: ${badgeData.name}`);
      }
    }
    
    console.log('✅ Migration completed successfully');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

// Run migration
migrateToMongoDB();

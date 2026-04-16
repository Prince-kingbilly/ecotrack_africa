import mongoose, { Schema, Document } from 'mongoose';

// Country Schema
const countrySchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    maxlength: 5
  },
  flag: {
    type: String,
    required: true,
    trim: true
  },
  currency: {
    type: String,
    required: true,
    trim: true,
    maxlength: 10
  },
  timezone: {
    type: String,
    required: true,
    trim: true
  },
  default_language: {
    type: String,
    required: true,
    trim: true,
    maxlength: 10
  },
  is_active: {
    type: Boolean,
    default: true
  },
  config: {
    features: {
      waste_management: {
        type: Boolean,
        default: true
      },
      tree_planting: {
        type: Boolean,
        default: true
      },
      pollution_reporting: {
        type: Boolean,
        default: true
      },
      competitions: {
        type: Boolean,
        default: true
      },
      rewards: {
        type: Boolean,
        default: true
      },
      notifications: {
        type: Boolean,
        default: true
      }
    },
    regulations: {
      max_co2_per_tree: {
        type: Number,
        default: 50
      },
      required_verification: {
        type: Boolean,
        default: true
      },
      reporting_deadline_hours: {
        type: Number,
        default: 24
      }
    },
    services: {
      emergency_number: String,
      police_number: String,
      ambulance_number: String,
      fire_number: String,
      environmental_hotline: String,
      waste_management: String,
      forestry_department: String
    },
    localization: {
      date_format: {
        type: String,
        enum: ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'],
        default: 'DD/MM/YYYY'
      },
      time_format: {
        type: String,
        enum: ['12h', '24h'],
        default: '24h'
      },
      currency_symbol: String,
      distance_unit: {
        type: String,
        enum: ['km', 'miles'],
        default: 'km'
      }
    }
  },
  supported_languages: [{
    code: String,
    name: String,
    flag: String,
    is_default: Boolean
  }],
  statistics: {
    total_users: {
      type: Number,
      default: 0
    },
    total_organizations: {
      type: Number,
      default: 0
    },
    total_trees: {
      type: Number,
      default: 0
    },
    total_reports: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
countrySchema.index({ code: 1 }, { unique: true });
countrySchema.index({ is_active: 1 });
countrySchema.index({ name: 1 });

export interface ICountry extends Document {
  name: string;
  code: string;
  flag: string;
  currency: string;
  timezone: string;
  default_language: string;
  is_active?: boolean;
  config?: {
    features?: {
      waste_management?: boolean;
      tree_planting?: boolean;
      pollution_reporting?: boolean;
      competitions?: boolean;
      rewards?: boolean;
      notifications?: boolean;
    };
    regulations?: {
      max_co2_per_tree?: number;
      required_verification?: boolean;
      reporting_deadline_hours?: number;
    };
    services?: {
      emergency_number?: string;
      police_number?: string;
      ambulance_number?: string;
      fire_number?: string;
      environmental_hotline?: string;
      waste_management?: string;
      forestry_department?: string;
    };
    localization?: {
      date_format?: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
      time_format?: '12h' | '24h';
      currency_symbol?: string;
      distance_unit?: 'km' | 'miles';
    };
  };
  supported_languages?: Array<{
    code: string;
    name: string;
    flag: string;
    is_default?: boolean;
  }>;
  statistics?: {
    total_users?: number;
    total_organizations?: number;
    total_trees?: number;
    total_reports?: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export const Country = mongoose.model<ICountry>('Country', countrySchema);

// Language Schema
const languageSchema = new Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    maxlength: 10
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  flag: {
    type: String,
    required: true,
    trim: true
  },
  is_active: {
    type: Boolean,
    default: true
  },
  is_rtl: {
    type: Boolean,
    default: false
  },
  translations: {
    ui_elements: {
      type: Schema.Types.Mixed,
      default: {}
    },
    error_messages: {
      type: Schema.Types.Mixed,
      default: {}
    },
    email_templates: {
      type: Schema.Types.Mixed,
      default: {}
    },
    notifications: {
      type: Schema.Types.Mixed,
      default: {}
    }
  },
  supported_countries: [{
    type: String,
    trim: true
  }],
  fallback_language: {
    type: String,
    trim: true,
    maxlength: 10
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
languageSchema.index({ code: 1 }, { unique: true });
languageSchema.index({ is_active: 1 });

export interface ILanguage extends Document {
  code: string;
  name: string;
  flag: string;
  is_active?: boolean;
  is_rtl?: boolean;
  translations?: {
    ui_elements?: any;
    error_messages?: any;
    email_templates?: any;
    notifications?: any;
  };
  supported_countries?: string[];
  fallback_language?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const Language = mongoose.model<ILanguage>('Language', languageSchema);

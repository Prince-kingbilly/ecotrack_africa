import mongoose, { Schema, Document } from 'mongoose';

// Pollution Report Schema
const pollutionReportSchema = new Schema({
  user_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['air', 'water', 'soil', 'noise', 'light', 'radiation', 'thermal']
  },
  severity_level: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 255
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true,
    maxlength: 255
  },
  coordinates: {
    latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180
    }
  },
  country: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  images: [{
    url: String,
    caption: String,
    uploaded_at: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['open', 'investigating', 'resolved', 'closed'],
    default: 'open'
  },
  assigned_authority_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  assigned_org_id: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    default: null
  },
  assignment_notes: {
    type: String,
    trim: true
  },
  assigned_at: {
    type: Date,
    default: null
  },
  status_notes: {
    type: String,
    trim: true
  },
  resolved_at: {
    type: Date,
    default: null
  },
  measurements: {
    air_quality_index: {
      type: Number,
      min: 0,
      max: 500
    },
    ph_level: {
      type: Number,
      min: 0,
      max: 14
    },
    temperature: {
      type: Number,
      min: -50,
      max: 60
    },
    noise_level_db: {
      type: Number,
      min: 0,
      max: 140
    },
    radiation_level: {
      type: Number,
      min: 0
    }
  },
  health_impact_assessment: {
    affected_population: Number,
    health_risks: [String],
    recommended_actions: [String],
    urgency_level: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    }
  },
  source_identification: {
    suspected_source: String,
    industry_type: String,
    company_name: String,
    permit_number: String
  },
  follow_up_reports: [{
    report_date: Date,
    findings: String,
    actions_taken: String,
    next_steps: String,
    reported_by: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
pollutionReportSchema.index({ user_id: 1 });
pollutionReportSchema.index({ status: 1 });
pollutionReportSchema.index({ category: 1 });
pollutionReportSchema.index({ coordinates: '2dsphere' });
pollutionReportSchema.index({ country: 1 });
pollutionReportSchema.index({ created_at: -1 });

export interface IPollutionReport extends Document {
  user_id: mongoose.Types.ObjectId;
  category: 'air' | 'water' | 'soil' | 'noise' | 'light' | 'radiation' | 'thermal';
  severity_level: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  location: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  country: string;
  images?: Array<{
    url: string;
    caption?: string;
    uploaded_at: Date;
  }>;
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  assigned_authority_id?: mongoose.Types.ObjectId;
  assigned_org_id?: mongoose.Types.ObjectId;
  assignment_notes?: string;
  assigned_at?: Date;
  status_notes?: string;
  resolved_at?: Date;
  measurements?: {
    air_quality_index?: number;
    ph_level?: number;
    temperature?: number;
    noise_level_db?: number;
    radiation_level?: number;
  };
  health_impact_assessment?: {
    affected_population?: number;
    health_risks?: string[];
    recommended_actions?: string[];
    urgency_level?: 'low' | 'medium' | 'high' | 'critical';
  };
  source_identification?: {
    suspected_source?: string;
    industry_type?: string;
    company_name?: string;
    permit_number?: string;
  };
  follow_up_reports?: Array<{
    report_date: Date;
    findings: string;
    actions_taken: string;
    next_steps: string;
    reported_by?: mongoose.Types.ObjectId;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

export const PollutionReport = mongoose.model<IPollutionReport>('PollutionReport', pollutionReportSchema);

// Pollution Alert Schema
const pollutionAlertSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 255
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true
  },
  target_audience: {
    type: String,
    enum: ['all', 'nearby', 'specific'],
    default: 'all'
  },
  affected_areas: [{
    type: String,
    trim: true
  }],
  coordinates: {
    type: {
      type: String,
      enum: ['Point', 'Polygon', 'Circle'],
      default: 'Point'
    },
    coordinates: [Number]
  },
  radius_km: {
    type: Number,
    default: null
  },
  created_by: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  is_active: {
    type: Boolean,
    default: true
  },
  expires_at: {
    type: Date,
    default: null
  },
  delivery_methods: {
    email: {
      type: Boolean,
      default: true
    },
    sms: {
      type: Boolean,
      default: false
    },
    push: {
      type: Boolean,
      default: true
    },
    in_app: {
      type: Boolean,
      default: true
    }
  },
  sent_count: {
    type: Number,
    default: 0
  },
  read_count: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
pollutionAlertSchema.index({ created_at: -1 });
pollutionAlertSchema.index({ severity: 1 });
pollutionAlertSchema.index({ is_active: 1 });
pollutionAlertSchema.index({ coordinates: '2dsphere' });

export interface IPollutionAlert extends Document {
  title: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  target_audience: 'all' | 'nearby' | 'specific';
  affected_areas?: string[];
  coordinates?: {
    type: 'Point' | 'Polygon' | 'Circle';
    coordinates: number[];
  };
  radius_km?: number;
  created_by: mongoose.Types.ObjectId;
  is_active?: boolean;
  expires_at?: Date;
  delivery_methods?: {
    email?: boolean;
    sms?: boolean;
    push?: boolean;
    in_app?: boolean;
  };
  sent_count?: number;
  read_count?: number;
  createdAt: Date;
  updatedAt: Date;
}

export const PollutionAlert = mongoose.model<IPollutionAlert>('PollutionAlert', pollutionAlertSchema);

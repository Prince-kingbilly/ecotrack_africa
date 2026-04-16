import mongoose, { Schema, Document } from 'mongoose';

// Report Schema
const reportSchema = new Schema({
  user_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['waste', 'air', 'water', 'noise', 'deforestation', 'other'],
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 255
  },
  description: {
    type: String,
    trim: true
  },
  location: {
    type: String,
    trim: true,
    maxlength: 255
  },
  country: {
    type: String,
    trim: true,
    maxlength: 100
  },
  coordinates: {
    latitude: {
      type: Number,
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      min: -180,
      max: 180
    }
  },
  severity: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  image_url: {
    type: String,
    maxlength: 500
  },
  images: [{
    url: String,
    caption: String,
    uploaded_at: {
      type: Date,
      default: Date.now
    }
  }],
  category: {
    type: String,
    trim: true,
    maxlength: 50
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    default: 0
  },
  recyclable: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['Open', 'Investigating', 'Verified', 'Resolved'],
    default: 'Open'
  },
  is_approved: {
    type: Boolean,
    default: false
  },
  is_rejected: {
    type: Boolean,
    default: false
  },
  assigned_to: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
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
  tags: [{
    type: String,
    trim: true
  }],
  upvotes: {
    type: Number,
    default: 0
  },
  downvotes: {
    type: Number,
    default: 0
  },
  ai_analysis: {
    confidence_score: Number,
    detected_objects: [String],
    severity_assessment: String,
    recommendations: [String]
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
reportSchema.index({ user_id: 1 });
reportSchema.index({ status: 1 });
reportSchema.index({ type: 1 });
reportSchema.index({ assigned_to: 1 });
reportSchema.index({ created_at: -1 });
reportSchema.index({ coordinates: '2dsphere' });
reportSchema.index({ tags: 1 });

export interface IReport extends Document {
  user_id: mongoose.Types.ObjectId;
  type: 'waste' | 'air' | 'water' | 'noise' | 'deforestation' | 'other';
  title: string;
  description?: string;
  location?: string;
  country?: string;
  coordinates?: {
    latitude?: number;
    longitude?: number;
  };
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  image_url?: string;
  images?: Array<{
    url: string;
    caption?: string;
    uploaded_at: Date;
  }>;
  category?: string;
  confidence?: number;
  recyclable?: boolean;
  status: 'Open' | 'Investigating' | 'Verified' | 'Resolved';
  is_approved?: boolean;
  is_rejected?: boolean;
  assigned_to?: mongoose.Types.ObjectId;
  assigned_authority_id?: mongoose.Types.ObjectId;
  assigned_org_id?: mongoose.Types.ObjectId;
  assignment_notes?: string;
  assigned_at?: Date;
  status_notes?: string;
  resolved_at?: Date;
  tags?: string[];
  upvotes?: number;
  downvotes?: number;
  ai_analysis?: {
    confidence_score?: number;
    detected_objects?: string[];
    severity_assessment?: string;
    recommendations?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

export const Report = mongoose.model<IReport>('Report', reportSchema);

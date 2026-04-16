import mongoose, { Schema, Document } from 'mongoose';

// Tree Schema
const treeSchema = new Schema({
  user_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  organization_id: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    default: null
  },
  species: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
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
      required: false,
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      required: false,
      min: -180,
      max: 180
    }
  },
  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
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
  notes: {
    type: String,
    trim: true
  },
  estimated_co2_offset: {
    type: Number,
    default: 0,
    min: 0
  },
  verified_by: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  verified_at: {
    type: Date,
    default: null
  },
  verification_notes: {
    type: String,
    trim: true
  },
  planting_date: {
    type: Date,
    default: Date.now
  },
  height_cm: {
    type: Number,
    min: 0
  },
  health_status: {
    type: String,
    enum: ['healthy', 'stressed', 'diseased', 'dead'],
    default: 'healthy'
  },
  care_instructions: {
    watering_frequency: String,
    fertilizing_schedule: String,
    pest_control_notes: String
  },
  tags: [{
    type: String,
    trim: true
  }],
  public_visibility: {
    type: Boolean,
    default: true
  },
  group_id: {
    type: Schema.Types.ObjectId,
    ref: 'TreeGroup',
    default: null
  },
  challenge_id: {
    type: Schema.Types.ObjectId,
    ref: 'TreeChallenge',
    default: null
  },
  last_cared_date: {
    type: Date,
    default: null
  },
  height: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
treeSchema.index({ user_id: 1 });
treeSchema.index({ organization_id: 1 });
treeSchema.index({ status: 1 });
treeSchema.index({ location: 1 });
treeSchema.index({ coordinates: '2dsphere' });
treeSchema.index({ species: 1 });
treeSchema.index({ planting_date: -1 });

export interface ITree extends Document {
  user_id: mongoose.Types.ObjectId;
  organization_id?: mongoose.Types.ObjectId;
  species: string;
  location: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  status: 'pending' | 'verified' | 'rejected';
  image_url?: string;
  images?: Array<{
    url: string;
    caption?: string;
    uploaded_at: Date;
  }>;
  notes?: string;
  estimated_co2_offset?: number;
  verified_by?: mongoose.Types.ObjectId;
  verified_at?: Date;
  verification_notes?: string;
  planting_date?: Date;
  height_cm?: number;
  health_status: 'healthy' | 'stressed' | 'diseased' | 'dead';
  care_instructions?: {
    watering_frequency?: string;
    fertilizing_schedule?: string;
    pest_control_notes?: string;
  };
  tags?: string[];
  public_visibility?: boolean;
  group_id?: mongoose.Types.ObjectId;
  challenge_id?: mongoose.Types.ObjectId;
  last_cared_date?: Date;
  height?: number;
  createdAt: Date;
  updatedAt: Date;
}

export const Tree = mongoose.model<ITree>('Tree', treeSchema);

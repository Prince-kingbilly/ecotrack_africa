import mongoose, { Schema, Document } from 'mongoose';

export interface IWasteBin extends Document {
  name: string;
  location: string;
  country: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  type: 'general' | 'recycling' | 'organic' | 'hazardous' | 'electronic';
  capacity: number; // Maximum capacity in percentage
  current_fill: number; // Current fill level in percentage
  status: 'active' | 'maintenance' | 'full' | 'inactive';
  description?: string;
  images?: Array<{
    url: string;
    caption?: string;
    uploaded_at: Date;
  }>;
  last_updated: Date;
  created_at: Date;
}

const WasteBinSchema = new Schema<IWasteBin>({
  name: {
    type: String,
    required: true,
    maxlength: 255,
    trim: true
  },
  location: {
    type: String,
    required: true,
    maxlength: 500,
    trim: true
  },
  country: {
    type: String,
    required: true,
    maxlength: 100,
    index: true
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
  type: {
    type: String,
    enum: ['general', 'recycling', 'organic', 'hazardous', 'electronic'],
    required: true,
    index: true
  },
  capacity: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    default: 100
  },
  current_fill: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    default: 0
  },
  status: {
    type: String,
    enum: ['active', 'maintenance', 'full', 'inactive'],
    required: true,
    default: 'active',
    index: true
  },
  description: {
    type: String,
    maxlength: 1000,
    trim: true
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    caption: {
      type: String,
      maxlength: 255
    },
    uploaded_at: {
      type: Date,
      default: Date.now
    }
  }],
  last_updated: {
    type: Date,
    default: Date.now
  },
  created_at: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Geospatial index for location queries
WasteBinSchema.index({ coordinates: '2dsphere' });

// Compound indexes for better query performance
WasteBinSchema.index({ country: 1, type: 1, status: 1 });
WasteBinSchema.index({ 'coordinates.latitude': 1, 'coordinates.longitude': 1 });
WasteBinSchema.index({ type: 1, current_fill: 1 });

export const WasteBin = mongoose.model<IWasteBin>('WasteBin', WasteBinSchema);

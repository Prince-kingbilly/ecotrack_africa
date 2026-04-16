import mongoose, { Schema, Document } from 'mongoose';

// Tree Care Schema
const treeCareSchema = new Schema({
  tree_id: {
    type: Schema.Types.ObjectId,
    ref: 'Tree',
    required: true
  },
  user_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  care_type: {
    type: String,
    required: true,
    enum: ['watering', 'pruning', 'fertilizing', 'pest_control', 'general', 'growth_update'],
    default: 'general'
  },
  notes: {
    type: String,
    trim: true,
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
  care_date: {
    type: Date,
    required: true,
    default: Date.now
  },
  next_care_date: {
    type: Date
  },
  care_duration: {
    type: Number, // in minutes
    min: 0
  },
  materials_used: {
    type: String,
    trim: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
treeCareSchema.index({ tree_id: 1 });
treeCareSchema.index({ user_id: 1 });
treeCareSchema.index({ care_type: 1 });
treeCareSchema.index({ care_date: -1 });

export interface ITreeCare extends Document {
  tree_id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
  care_type: 'watering' | 'pruning' | 'fertilizing' | 'pest_control' | 'general' | 'growth_update';
  notes?: string;
  images?: Array<{
    url: string;
    caption?: string;
    uploaded_at: Date;
  }>;
  care_date: Date;
  next_care_date?: Date;
  care_duration?: number;
  materials_used?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const TreeCare = mongoose.model<ITreeCare>('TreeCare', treeCareSchema);

import mongoose, { Schema, Document } from 'mongoose';

// Badge Schema
const badgeSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  icon: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    enum: ['achievement', 'milestone', 'competition', 'community', 'environmental'],
    required: true
  },
  points_value: {
    type: Number,
    default: 0
  },
  requirements: {
    type: String,
    required: true
  },
  is_active: {
    type: Boolean,
    default: true
  },
  rarity: {
    type: String,
    enum: ['common', 'uncommon', 'rare', 'legendary'],
    default: 'common'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
badgeSchema.index({ category: 1 });
badgeSchema.index({ is_active: 1 });
badgeSchema.index({ rarity: 1 });

export interface IBadge extends Document {
  name: string;
  description: string;
  icon: string;
  category: 'achievement' | 'milestone' | 'competition' | 'community' | 'environmental';
  points_value?: number;
  requirements: string;
  is_active?: boolean;
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  createdAt: Date;
  updatedAt: Date;
}

export const Badge = mongoose.model<IBadge>('Badge', badgeSchema);

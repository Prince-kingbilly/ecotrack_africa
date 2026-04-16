import mongoose, { Schema, Document } from 'mongoose';

// Tree Challenge Schema
const treeChallengeSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  target_trees: {
    type: Number,
    required: true,
    min: 1
  },
  start_date: {
    type: Date,
    required: true
  },
  end_date: {
    type: Date,
    required: true
  },
  created_by: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  participants: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  status: {
    type: String,
    enum: ['upcoming', 'active', 'completed', 'cancelled'],
    default: 'upcoming'
  },
  challenge_type: {
    type: String,
    enum: ['individual', 'group', 'organization'],
    default: 'individual'
  },
  rewards: {
    type: String,
    trim: true
  },
  challenge_image: {
    type: String,
    maxlength: 500
  },
  rules: {
    type: String,
    trim: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
treeChallengeSchema.index({ created_by: 1 });
treeChallengeSchema.index({ participants: 1 });
treeChallengeSchema.index({ status: 1 });
treeChallengeSchema.index({ start_date: 1 });
treeChallengeSchema.index({ end_date: 1 });

export interface ITreeChallenge extends Document {
  title: string;
  description: string;
  target_trees: number;
  start_date: Date;
  end_date: Date;
  created_by: mongoose.Types.ObjectId;
  participants?: mongoose.Types.ObjectId[];
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  challenge_type: 'individual' | 'group' | 'organization';
  rewards?: string;
  challenge_image?: string;
  rules?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const TreeChallenge = mongoose.model<ITreeChallenge>('TreeChallenge', treeChallengeSchema);

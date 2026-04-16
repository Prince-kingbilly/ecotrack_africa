import mongoose, { Schema, Document } from 'mongoose';

// Tree Growth Schema
const treeGrowthSchema = new Schema({
  tree_id: {
    type: Schema.Types.ObjectId,
    ref: 'Tree',
    required: true
  },
  height_cm: {
    type: Number,
    required: true,
    min: 0
  },
  diameter_cm: {
    type: Number,
    required: true,
    min: 0
  },
  health_status: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor'],
    default: 'good'
  },
  notes: {
    type: String,
    trim: true
  },
  measured_by: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  measured_at: {
    type: Date,
    default: Date.now
  },
  images: [{
    url: String,
    caption: String,
    uploaded_at: {
      type: Date,
      default: Date.now
    }
  }],
  environmental_conditions: {
    temperature: Number,
    humidity: Number,
    rainfall_mm: Number,
    soil_ph: Number
  },
  care_actions_taken: [{
    action: String,
    date: Date,
    notes: String
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
treeGrowthSchema.index({ tree_id: 1 });
treeGrowthSchema.index({ measured_at: -1 });

export interface ITreeGrowth extends Document {
  tree_id: mongoose.Types.ObjectId;
  height_cm: number;
  diameter_cm: number;
  health_status: 'excellent' | 'good' | 'fair' | 'poor';
  notes?: string;
  measured_by?: mongoose.Types.ObjectId;
  measured_at?: Date;
  images?: Array<{
    url: string;
    caption?: string;
    uploaded_at: Date;
  }>;
  environmental_conditions?: {
    temperature?: number;
    humidity?: number;
    rainfall_mm?: number;
    soil_ph?: number;
  };
  care_actions_taken?: Array<{
    action: string;
    date: Date;
    notes?: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

export const TreeGrowth = mongoose.model<ITreeGrowth>('TreeGrowth', treeGrowthSchema);

// Competition Schema
const competitionSchema = new Schema({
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
  start_date: {
    type: Date,
    required: true
  },
  end_date: {
    type: Date,
    required: true
  },
  target_trees: {
    type: Number,
    default: 1000,
    min: 1
  },
  prize_description: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active'
  },
  created_by: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  rules: {
    type: String,
    trim: true
  },
  prizes: {
    type: String,
    trim: true
  },
  max_participants: {
    type: Number,
    default: null
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  type: {
    type: String,
    enum: ['tree_planting', 'waste_cleanup', 'community_service'],
    default: 'tree_planting'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
competitionSchema.index({ status: 1 });
competitionSchema.index({ start_date: 1 });
competitionSchema.index({ end_date: 1 });
competitionSchema.index({ type: 1 });

export interface ICompetition extends Document {
  title: string;
  description: string;
  start_date: Date;
  end_date: Date;
  target_trees?: number;
  prize_description?: string;
  status: 'active' | 'completed' | 'cancelled';
  created_by: mongoose.Types.ObjectId;
  rules?: string;
  prizes?: string;
  max_participants?: number;
  difficulty: 'easy' | 'medium' | 'hard';
  type: 'tree_planting' | 'waste_cleanup' | 'community_service';
  createdAt: Date;
  updatedAt: Date;
}

export const Competition = mongoose.model<ICompetition>('Competition', competitionSchema);

// Competition Entry Schema
const competitionEntrySchema = new Schema({
  competition_id: {
    type: Schema.Types.ObjectId,
    ref: 'Competition',
    required: true
  },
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
  trees_planted: {
    type: Number,
    default: 0,
    min: 0
  },
  progress: {
    type: Number,
    default: 0,
    min: 0
  },
  target: {
    type: Number,
    required: true,
    min: 1
  },
  joined_at: {
    type: Date,
    default: Date.now
  },
  completed_at: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['joined', 'in_progress', 'completed', 'withdrawn'],
    default: 'joined'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
competitionEntrySchema.index({ competition_id: 1, user_id: 1 }, { unique: true });
competitionEntrySchema.index({ competition_id: 1 });
competitionEntrySchema.index({ user_id: 1 });

export interface ICompetitionEntry extends Document {
  competition_id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
  organization_id?: mongoose.Types.ObjectId;
  trees_planted?: number;
  progress?: number;
  target: number;
  joined_at?: Date;
  completed_at?: Date;
  status: 'joined' | 'in_progress' | 'completed' | 'withdrawn';
  createdAt: Date;
  updatedAt: Date;
}

export const CompetitionEntry = mongoose.model<ICompetitionEntry>('CompetitionEntry', competitionEntrySchema);

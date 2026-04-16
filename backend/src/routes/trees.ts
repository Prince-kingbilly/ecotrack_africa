// models/Tree.ts
import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import { z } from 'zod';

// ==================== Validation Schemas ====================

// Zod validation schema for Tree
export const TreeValidationSchema = z.object({
  user_id: z.string().or(z.instanceof(Types.ObjectId)),
  species: z.string().min(2).max(100),
  location: z.string().max(500).optional(),
  coordinates: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180)
  }).nullable().optional(),
  planting_date: z.date(),
  height: z.number().min(0).max(100).default(0),
  health_status: z.enum(['healthy', 'moderate', 'poor', 'dead', 'critical']).default('healthy'),
  notes: z.string().max(1000).optional(),
  images: z.array(z.string().url()).max(20).default([]),
  status: z.enum(['pending', 'verified', 'rejected', 'deleted']).default('pending'),
  estimated_co2_offset: z.number().min(0).default(0),
  last_cared_date: z.date().optional(),
  care_history: z.array(z.object({
    care_date: z.date(),
    care_type: z.string(),
    notes: z.string().optional(),
    images: z.array(z.string()).optional(),
    actions_performed: z.array(z.string()),
    health_status_before: z.string(),
    health_status_after: z.string()
  })).default([]),
  growth_history: z.array(z.object({
    date: z.date(),
    height: z.number(),
    health_status: z.string(),
    notes: z.string().optional(),
    image_url: z.string().url().optional()
  })).default([]),
  tree_type: z.enum(['fruit', 'shade', 'ornamental', 'timber', 'medicinal', 'other']).default('other'),
  soil_condition: z.enum(['excellent', 'good', 'moderate', 'poor', 'unknown']).default('unknown'),
  watering_schedule: z.enum(['daily', 'weekly', 'biweekly', 'monthly', 'as_needed']).default('as_needed'),
  sunlight_exposure: z.enum(['full_sun', 'partial_sun', 'partial_shade', 'full_shade']).optional(),
  tags: z.array(z.string()).max(20).default([]),
  metadata: z.record(z.any()).default({}),
  created_at: z.date().default(() => new Date()),
  updated_at: z.date().default(() => new Date()),
  deleted_at: z.date().nullable().optional(),
  deleted_by: z.string().optional()
});

// ==================== Interfaces ====================

export interface ICoordinates {
  lat: number;
  lng: number;
}

export interface ICareRecord {
  care_date: Date;
  care_type: string;
  notes?: string;
  images?: string[];
  actions_performed: string[];
  health_status_before: string;
  health_status_after: string;
}

export interface IGrowthRecord {
  date: Date;
  height: number;
  health_status: string;
  notes?: string;
  image_url?: string;
}

export interface ITree extends Document {
  user_id: Types.ObjectId;
  species: string;
  location: string;
  coordinates: ICoordinates | null;
  planting_date: Date;
  height: number;
  health_status: 'healthy' | 'moderate' | 'poor' | 'dead' | 'critical';
  notes: string;
  images: string[];
  status: 'pending' | 'verified' | 'rejected' | 'deleted';
  estimated_co2_offset: number;
  last_cared_date: Date;
  care_history: ICareRecord[];
  growth_history: IGrowthRecord[];
  tree_type: 'fruit' | 'shade' | 'ornamental' | 'timber' | 'medicinal' | 'other';
  soil_condition: 'excellent' | 'good' | 'moderate' | 'poor' | 'unknown';
  watering_schedule: 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'as_needed';
  sunlight_exposure?: 'full_sun' | 'partial_sun' | 'partial_shade' | 'full_shade';
  tags: string[];
  metadata: Map<string, any>;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
  deleted_by?: string;
  
  // Instance methods
  calculateAge(): number;
  needsCare(): boolean;
  getCO2Offset(): number;
  getCareScore(): number;
  toJSON(): object;
}

// ==================== Schema Definition ====================

const TreeSchema = new Schema<ITree>({
  user_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  species: {
    type: String,
    required: [true, 'Species is required'],
    trim: true,
    minlength: [2, 'Species must be at least 2 characters'],
    maxlength: [100, 'Species cannot exceed 100 characters'],
    lowercase: true,
    index: true
  },
  location: {
    type: String,
    trim: true,
    maxlength: [500, 'Location cannot exceed 500 characters'],
    default: ''
  },
  coordinates: {
    lat: { type: Number, min: -90, max: 90 },
    lng: { type: Number, min: -180, max: 180 }
  },
  planting_date: {
    type: Date,
    required: [true, 'Planting date is required'],
    default: Date.now,
    index: true
  },
  height: {
    type: Number,
    min: [0, 'Height cannot be negative'],
    max: [100, 'Height cannot exceed 100 meters'],
    default: 0
  },
  health_status: {
    type: String,
    enum: ['healthy', 'moderate', 'poor', 'dead', 'critical'],
    default: 'healthy',
    index: true
  },
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    default: ''
  },
  images: [{
    type: String,
    validate: {
      validator: (v: string) => /^https?:\/\/.+/.test(v),
      message: 'Invalid image URL format'
    }
  }],
  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected', 'deleted'],
    default: 'pending',
    index: true
  },
  estimated_co2_offset: {
    type: Number,
    min: 0,
    default: 0
  },
  last_cared_date: {
    type: Date,
    default: Date.now
  },
  care_history: [{
    care_date: { type: Date, required: true, default: Date.now },
    care_type: { type: String, required: true },
    notes: { type: String, maxlength: 500 },
    images: [String],
    actions_performed: [{ type: String, required: true }],
    health_status_before: { type: String, required: true },
    health_status_after: { type: String, required: true }
  }],
  growth_history: [{
    date: { type: Date, required: true, default: Date.now },
    height: { type: Number, required: true, min: 0 },
    health_status: { type: String, required: true },
    notes: { type: String, maxlength: 500 },
    image_url: { type: String }
  }],
  tree_type: {
    type: String,
    enum: ['fruit', 'shade', 'ornamental', 'timber', 'medicinal', 'other'],
    default: 'other'
  },
  soil_condition: {
    type: String,
    enum: ['excellent', 'good', 'moderate', 'poor', 'unknown'],
    default: 'unknown'
  },
  watering_schedule: {
    type: String,
    enum: ['daily', 'weekly', 'biweekly', 'monthly', 'as_needed'],
    default: 'as_needed'
  },
  sunlight_exposure: {
    type: String,
    enum: ['full_sun', 'partial_sun', 'partial_shade', 'full_shade']
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
    index: true
  }],
  metadata: {
    type: Map,
    of: Schema.Types.Mixed,
    default: {}
  },
  created_at: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  updated_at: {
    type: Date,
    default: Date.now
  },
  deleted_at: Date,
  deleted_by: {
    type: String,
    ref: 'User'
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  toJSON: { virtuals: true, getters: true },
  toObject: { virtuals: true, getters: true }
});

// ==================== Indexes ====================

// Compound indexes for common queries
TreeSchema.index({ user_id: 1, created_at: -1 });
TreeSchema.index({ user_id: 1, species: 1 });
TreeSchema.index({ user_id: 1, health_status: 1 });
TreeSchema.index({ species: 1, health_status: 1 });
TreeSchema.index({ planting_date: -1 });
TreeSchema.index({ coordinates: '2dsphere' }); // For geospatial queries
TreeSchema.index({ tags: 1 });
TreeSchema.index({ status: 1, created_at: -1 });

// Text search index
TreeSchema.index({ 
  species: 'text', 
  location: 'text', 
  notes: 'text',
  tags: 'text'
});

// ==================== Virtuals ====================

TreeSchema.virtual('age_days').get(function(this: ITree) {
  return Math.floor((Date.now() - this.planting_date.getTime()) / (1000 * 60 * 60 * 24));
});

TreeSchema.virtual('age_years').get(function(this: ITree) {
  return this.age_days / 365;
});

TreeSchema.virtual('care_streak').get(function(this: ITree) {
  if (!this.care_history.length) return 0;
  
  let streak = 1;
  const cares = [...this.care_history].sort((a, b) => b.care_date.getTime() - a.care_date.getTime());
  
  for (let i = 1; i < cares.length; i++) {
    const daysDiff = Math.floor((cares[i-1].care_date.getTime() - cares[i].care_date.getTime()) / (1000 * 60 * 60 * 24));
    if (daysDiff <= 35) streak++;
    else break;
  }
  
  return streak;
});

TreeSchema.virtual('is_healthy').get(function(this: ITree) {
  return this.health_status === 'healthy' || this.health_status === 'moderate';
});

// ==================== Instance Methods ====================

TreeSchema.methods.calculateAge = function(this: ITree): number {
  return Math.floor((Date.now() - this.planting_date.getTime()) / (1000 * 60 * 60 * 24));
};

TreeSchema.methods.needsCare = function(this: ITree): boolean {
  const daysSinceCare = Math.floor((Date.now() - (this.last_cared_date || this.planting_date).getTime()) / (1000 * 60 * 60 * 24));
  return daysSinceCare > 30;
};

TreeSchema.methods.getCO2Offset = function(this: ITree): number {
  const baseOffsets: Record<string, number> = {
    'eucalyptus': 25, 'acacia': 20, 'mango': 15, 'bamboo': 30,
    'baobab': 35, 'pine': 22, 'neem': 18, 'oak': 28,
    'maple': 24, 'cedar': 26, 'teak': 32, 'mahogany': 29
  };
  
  const baseRate = baseOffsets[this.species.toLowerCase()] || 15;
  const ageYears = this.age_years;
  const ageFactor = Math.min(ageYears / 10, 1);
  const healthFactors = { healthy: 1, moderate: 0.7, poor: 0.4, dead: 0, critical: 0.2 };
  const healthFactor = healthFactors[this.health_status];
  const heightFactor = Math.min(this.height / 20, 1.5);
  
  return Math.round(baseRate * (0.5 + ageFactor * 0.5) * healthFactor * heightFactor);
};

TreeSchema.methods.getCareScore = function(this: ITree): number {
  let score = 100;
  
  // Deduct for health issues
  if (this.health_status === 'moderate') score -= 20;
  if (this.health_status === 'poor') score -= 50;
  if (this.health_status === 'critical') score -= 80;
  if (this.health_status === 'dead') score = 0;
  
  // Bonus for care consistency
  const streak = this.care_streak;
  if (streak >= 12) score += 20;
  else if (streak >= 6) score += 10;
  else if (streak >= 3) score += 5;
  
  // Adjust for last care date
  if (this.needsCare()) score -= 15;
  
  return Math.max(0, Math.min(100, score));
};

TreeSchema.methods.toJSON = function(this: ITree) {
  const obj = this.toObject();
  obj.id = obj._id;
  delete obj._id;
  delete obj.__v;
  return obj;
};

// ==================== Static Methods ====================

interface ITreeModel extends Model<ITree> {
  findByUser(userId: string | Types.ObjectId, options?: any): Promise<ITree[]>;
  getStatistics(filters?: any): Promise<any>;
  getLeaderboard(limit?: number, timeRange?: string): Promise<any[]>;
  bulkCreate(trees: Partial<ITree>[]): Promise<ITree[]>;
}

TreeSchema.statics.findByUser = function(
  this: Model<ITree>,
  userId: string | Types.ObjectId,
  options: any = {}
): Promise<ITree[]> {
  return this.find({ user_id: userId, status: { $ne: 'deleted' } }, null, options).exec();
};

TreeSchema.statics.getStatistics = async function(
  this: Model<ITree>,
  filters: any = {}
): Promise<any> {
  const match: any = { status: { $ne: 'deleted' } };
  if (filters.user_id) match.user_id = filters.user_id;
  if (filters.start_date) match.planting_date = { $gte: filters.start_date };
  if (filters.end_date) match.planting_date = { ...match.planting_date, $lte: filters.end_date };
  
  const stats = await this.aggregate([
    { $match: match },
    { $group: {
        _id: null,
        total_trees: { $sum: 1 },
        total_height: { $sum: '$height' },
        total_co2: { $sum: '$estimated_co2_offset' },
        avg_height: { $avg: '$height' },
        unique_species: { $addToSet: '$species' },
        healthy_count: {
          $sum: { $cond: [{ $eq: ['$health_status', 'healthy'] }, 1, 0] }
        }
      }
    },
    { $project: {
        total_trees: 1,
        total_height: 1,
        total_co2: 1,
        avg_height: { $round: ['$avg_height', 2] },
        species_count: { $size: '$unique_species' },
        health_rate: {
          $multiply: [{ $divide: ['$healthy_count', '$total_trees'] }, 100]
        }
      }
    }
  ]);
  
  return stats[0] || {};
};

TreeSchema.statics.getLeaderboard = async function(
  this: Model<ITree>,
  limit: number = 50,
  timeRange: string = 'all'
): Promise<any[]> {
  const dateFilter: any = {};
  if (timeRange !== 'all') {
    const startDate = new Date();
    if (timeRange === 'week') startDate.setDate(startDate.getDate() - 7);
    if (timeRange === 'month') startDate.setMonth(startDate.getMonth() - 1);
    if (timeRange === 'year') startDate.setFullYear(startDate.getFullYear() - 1);
    dateFilter.planting_date = { $gte: startDate };
  }
  
  return this.aggregate([
    { $match: { status: 'verified', ...dateFilter } },
    { $group: {
        _id: '$user_id',
        trees_planted: { $sum: 1 },
        total_co2: { $sum: '$estimated_co2_offset' },
        unique_species: { $addToSet: '$species' },
        last_planted: { $max: '$planting_date' }
      }
    },
    { $sort: { trees_planted: -1 } },
    { $limit: limit },
    { $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    { $project: {
        user_id: '$_id',
        display_name: '$user.display_name',
        avatar_url: '$user.profile_image',
        trees_planted: 1,
        total_co2: 1,
        unique_species_count: { $size: '$unique_species' },
        last_planted: 1,
        rank: { $literal: 0 }
      }
    }
  ]);
};

TreeSchema.statics.bulkCreate = async function(
  this: Model<ITree>,
  trees: Partial<ITree>[]
): Promise<ITree[]> {
  return this.insertMany(trees, { ordered: false });
};

// ==================== Middleware ====================

// Pre-save middleware
TreeSchema.pre('save', function(this: ITree, next) {
  // Update CO2 offset before saving
  if (this.isModified('species') || this.isModified('height') || 
      this.isModified('health_status') || this.isModified('planting_date')) {
    this.estimated_co2_offset = this.getCO2Offset();
  }
  
  // Add to growth history if height or health changed
  if (this.isModified('height') || this.isModified('health_status')) {
    this.growth_history.push({
      date: new Date(),
      height: this.height,
      health_status: this.health_status,
      notes: 'Auto-recorded growth update'
    });
  }
  
  // Update timestamps
  this.updated_at = new Date();
  
  next();
});

// Pre-update middleware
TreeSchema.pre('findOneAndUpdate', function(next) {
  this.set({ updated_at: new Date() });
  gnext();
});

// Post-save middleware for logging
TreeSchema.post('save', function(doc: ITree) {
  console.log(`Tree saved: ${doc._id} - ${doc.species} by user ${doc.user_id}`);
});

// Post-remove middleware
TreeSchema.post('remove', function(doc: ITree) {
  console.log(`Tree removed: ${doc._id} - ${doc.species}`);
});

// ==================== Custom Validators ====================

// Validate that images are unique
TreeSchema.path('images').validate(function(images: string[]) {
  return images.length === new Set(images).size;
}, 'Images must be unique');

// Validate that coordinates are either both present or both null
TreeSchema.pre('validate', function(this: ITree, next) {
  if ((this.coordinates?.lat && !this.coordinates?.lng) || 
      (!this.coordinates?.lat && this.coordinates?.lng)) {
    next(new Error('Both latitude and longitude must be provided together'));
  }
  next();
});

// ==================== Plugins ====================

// Add pagination plugin if needed
// import mongoosePaginate from 'mongoose-paginate-v2';
// TreeSchema.plugin(mongoosePaginate);

// Add soft delete plugin if needed
// import mongooseDelete from 'mongoose-delete';
// TreeSchema.plugin(mongooseDelete, { deletedAt: true, overrideMethods: 'all' });

// ==================== Create and Export Model ====================

export const Tree = mongoose.model<ITree, ITreeModel>('Tree', TreeSchema);

// ==================== Type Guards and Helper Functions ====================

export function isTree(obj: any): obj is ITree {
  return obj && obj.species && obj.user_id && obj.planting_date;
}

export function getSpeciesList(): string[] {
  return [
    'eucalyptus', 'acacia', 'mango', 'bamboo', 'baobab', 'pine', 
    'neem', 'oak', 'maple', 'cedar', 'teak', 'mahogany', 'walnut', 
    'cherry', 'apple', 'orange', 'lemon', 'coconut', 'palm', 'fig', 'other'
  ];
}

export function getHealthStatusOptions(): string[] {
  return ['healthy', 'moderate', 'poor', 'dead', 'critical'];
}

export function getTreeTypeOptions(): string[] {
  return ['fruit', 'shade', 'ornamental', 'timber', 'medicinal', 'other'];
}

// ==================== Export Validation Schema ====================

export const CreateTreeDTO = TreeValidationSchema.omit({ 
  estimated_co2_offset: true, 
  care_history: true, 
  growth_history: true,
  created_at: true,
  updated_at: true,
  deleted_at: true,
  deleted_by: true
});

export const UpdateTreeDTO = TreeValidationSchema.partial();

// ==================== Example Usage ====================

/*
// Create a new tree
const newTree = new Tree({
  user_id: new Types.ObjectId('...'),
  species: 'oak',
  location: 'Central Park',
  coordinates: { lat: 40.7829, lng: -73.9654 },
  height: 2.5,
  tree_type: 'shade',
  tags: ['native', 'deciduous']
});

await newTree.save();

// Find trees needing care
const treesNeedingCare = await Tree.find({
  last_cared_date: { $lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
  health_status: { $ne: 'dead' }
});

// Get user statistics
const userStats = await Tree.getStatistics({ user_id: userId });

// Get leaderboard
const leaderboard = await Tree.getLeaderboard(20, 'month');
*/
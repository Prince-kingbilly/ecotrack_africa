import mongoose, { Schema, Document } from 'mongoose';

// Tree Group Schema
const treeGroupSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  location: {
    type: String,
    trim: true,
    maxlength: 255
  },
  created_by: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  is_private: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'archived'],
    default: 'active'
  },
  group_image: {
    type: String,
    maxlength: 500
  },
  planting_goal: {
    type: Number,
    default: 0,
    min: 0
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
treeGroupSchema.index({ created_by: 1 });
treeGroupSchema.index({ members: 1 });
treeGroupSchema.index({ status: 1 });
treeGroupSchema.index({ location: 1 });

export interface ITreeGroup extends Document {
  name: string;
  description?: string;
  location?: string;
  created_by: mongoose.Types.ObjectId;
  members?: mongoose.Types.ObjectId[];
  is_private?: boolean;
  status: 'active' | 'inactive' | 'archived';
  group_image?: string;
  planting_goal?: number;
  rules?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const TreeGroup = mongoose.model<ITreeGroup>('TreeGroup', treeGroupSchema);

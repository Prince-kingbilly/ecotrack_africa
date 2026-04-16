import mongoose, { Schema, Document } from 'mongoose';

// Organization Schema
const organizationSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 255
  },
  organization_type: {
    type: String,
    enum: ['school', 'ngo', 'group', 'other'],
    default: 'other'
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
  contact_email: {
    type: String,
    trim: true,
    maxlength: 255
  },
  contact_phone: {
    type: String,
    trim: true,
    maxlength: 20
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
organizationSchema.index({ name: 1 });
organizationSchema.index({ country: 1 });

export interface IOrganization extends Document {
  name: string;
  organization_type: 'school' | 'ngo' | 'group' | 'other';
  description?: string;
  location?: string;
  country?: string;
  contact_email?: string;
  contact_phone?: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export const Organization = mongoose.model<IOrganization>('Organization', organizationSchema);

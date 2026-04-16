import mongoose, { Schema, Document } from 'mongoose';

// User Schema
const userSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    maxlength: 255,
    lowercase: true
  },
  password_hash: {
    type: String,
    required: true,
    maxlength: 255
  },
  display_name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'authority'],
    default: 'user'
  },
  status: {
    type: String,
    enum: ['active', 'suspended', 'banned'],
    default: 'active'
  },
  organization_id: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    default: null
  },
  country: {
    type: String,
    trim: true,
    maxlength: 100
  },
  profile_image: {
    type: String,
    default: null
  },
  phone: {
    type: String,
    trim: true,
    default: null
  },
  bio: {
    type: String,
    trim: true,
    maxlength: 500
  },
  preferences: {
    language: {
      type: String,
      default: 'en'
    },
    timezone: {
      type: String,
      default: 'UTC'
    },
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      sms: {
        type: Boolean,
        default: false
      },
      push: {
        type: Boolean,
        default: true
      }
    }
  },
  points: {
    type: Number,
    default: 0
  },
  level: {
    type: Number,
    default: 1
  },
  streak_days: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { 
    virtuals: true,
    transform: function(doc, ret) {
      delete ret.password_hash;
      return ret;
    }
  },
  toObject: { virtuals: true }
});

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ status: 1 });
userSchema.index({ organization_id: 1 });
userSchema.index({ country: 1 });

export interface IUser extends Document {
  email: string;
  password_hash: string;
  display_name: string;
  role: 'user' | 'admin' | 'authority';
  status: 'active' | 'suspended' | 'banned';
  organization_id?: mongoose.Types.ObjectId;
  country?: string;
  profile_image?: string;
  phone?: string;
  bio?: string;
  preferences: {
    language: string;
    timezone: string;
    notifications: {
      email: boolean;
      sms: boolean;
      push: boolean;
    };
  };
  points: number;
  level: number;
  streak_days: number;
  createdAt: Date;
  updatedAt: Date;
}

export const User = mongoose.model<IUser>('User', userSchema);

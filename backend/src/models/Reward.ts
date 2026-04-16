import mongoose, { Schema, Document } from 'mongoose';

// Reward Schema
const rewardSchema = new Schema({
  user_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  points: {
    type: Number,
    default: 0
  },
  reason: {
    type: String,
    required: true,
    trim: true,
    maxlength: 255
  },
  type: {
    type: String,
    enum: ['earned', 'spent', 'bonus', 'penalty'],
    default: 'earned'
  },
  category: {
    type: String,
    enum: ['report', 'tree_planting', 'competition', 'verification', 'community_service', 'other'],
    default: 'other'
  },
  reference_id: {
    type: Schema.Types.ObjectId,
    default: null
  },
  reference_type: {
    type: String,
    enum: ['report', 'tree', 'competition', 'user'],
    default: null
  },
  expires_at: {
    type: Date,
    default: null
  },
  is_active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
rewardSchema.index({ user_id: 1 });
rewardSchema.index({ created_at: -1 });
rewardSchema.index({ type: 1 });
rewardSchema.index({ expires_at: 1 });

export interface IReward extends Document {
  user_id: mongoose.Types.ObjectId;
  points: number;
  reason: string;
  type: 'earned' | 'spent' | 'bonus' | 'penalty';
  category: 'report' | 'tree_planting' | 'competition' | 'verification' | 'community_service' | 'other';
  reference_id?: mongoose.Types.ObjectId;
  reference_type?: 'report' | 'tree' | 'competition' | 'user';
  expires_at?: Date;
  is_active?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const Reward = mongoose.model<IReward>('Reward', rewardSchema);

// User Badge Schema
const userBadgeSchema = new Schema({
  user_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  badge_id: {
    type: Schema.Types.ObjectId,
    ref: 'Badge',
    required: true
  },
  earned_at: {
    type: Date,
    default: Date.now
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  is_displayed: {
    type: Boolean,
    default: true
  },
  sharing_settings: {
    public_profile: {
      type: Boolean,
      default: true
    },
    social_media: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
userBadgeSchema.index({ user_id: 1, badge_id: 1 }, { unique: true });
userBadgeSchema.index({ earned_at: -1 });

export interface IUserBadge extends Document {
  user_id: mongoose.Types.ObjectId;
  badge_id: mongoose.Types.ObjectId;
  earned_at?: Date;
  progress?: number;
  is_displayed?: boolean;
  sharing_settings?: {
    public_profile?: boolean;
    social_media?: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

export const UserBadge = mongoose.model<IUserBadge>('UserBadge', userBadgeSchema);

// Notification Schema
const notificationSchema = new Schema({
  user_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['report_update', 'tree_verified', 'competition_update', 'reward_earned', 'pollution_alert', 'community_event', 'system'],
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 255
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  data: {
    type: Schema.Types.Mixed,
    default: {}
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  is_read: {
    type: Boolean,
    default: false
  },
  read_at: {
    type: Date,
    default: null
  },
  delivery_methods: {
    email: {
      sent: Boolean,
      delivered: Boolean,
      opened: Boolean,
      clicked: Boolean
    },
    sms: {
      sent: Boolean,
      delivered: Boolean,
      opened: Boolean
    },
    push: {
      sent: Boolean,
      delivered: Boolean,
      opened: Boolean,
      clicked: Boolean
    },
    in_app: {
      displayed: Boolean,
      clicked: Boolean
    }
  },
  expires_at: {
    type: Date,
    default: null
  },
  action_required: {
    type: Boolean,
    default: false
  },
  action_url: {
    type: String,
    default: null
  },
  category: {
    type: String,
    enum: ['reports', 'trees', 'competitions', 'rewards', 'pollution', 'community', 'system'],
    default: 'system'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
notificationSchema.index({ user_id: 1, is_read: 1 });
notificationSchema.index({ created_at: -1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ priority: 1 });
notificationSchema.index({ expires_at: 1 });

export interface INotification extends Document {
  user_id: mongoose.Types.ObjectId;
  type: 'report_update' | 'tree_verified' | 'competition_update' | 'reward_earned' | 'pollution_alert' | 'community_event' | 'system';
  title: string;
  message: string;
  data?: any;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  is_read?: boolean;
  read_at?: Date;
  delivery_methods?: {
    email?: {
      sent?: boolean;
      delivered?: boolean;
      opened?: boolean;
      clicked?: boolean;
    };
    sms?: {
      sent?: boolean;
      delivered?: boolean;
      opened?: boolean;
    };
    push?: {
      sent?: boolean;
      delivered?: boolean;
      opened?: boolean;
      clicked?: boolean;
    };
    in_app?: {
      displayed?: boolean;
      clicked?: boolean;
    };
  };
  expires_at?: Date;
  action_required?: boolean;
  action_url?: string;
  category?: 'reports' | 'trees' | 'competitions' | 'rewards' | 'pollution' | 'community' | 'system';
  createdAt: Date;
  updatedAt: Date;
}

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);

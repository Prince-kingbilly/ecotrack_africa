import mongoose, { Schema, Document } from 'mongoose';

export interface IReportValidation extends Document {
  report_id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
  validation_type: 'verified' | 'false_positive' | 'duplicate' | 'resolved';
  confidence: number; // 0-100 confidence level
  notes?: string;
  created_at: Date;
}

const ReportValidationSchema = new Schema<IReportValidation>({
  report_id: {
    type: Schema.Types.ObjectId,
    ref: 'Report',
    required: true,
    index: true
  },
  user_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  validation_type: {
    type: String,
    enum: ['verified', 'false_positive', 'duplicate', 'resolved'],
    required: true,
    index: true
  },
  confidence: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  notes: {
    type: String,
    maxlength: 500,
    trim: true
  },
  created_at: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Compound index to prevent duplicate validations by same user
ReportValidationSchema.index({ report_id: 1, user_id: 1 }, { unique: true });

export const ReportValidation = mongoose.model<IReportValidation>('ReportValidation', ReportValidationSchema);

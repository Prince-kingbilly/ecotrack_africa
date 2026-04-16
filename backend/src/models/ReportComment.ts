import mongoose, { Schema, Document } from 'mongoose';

export interface IReportComment extends Document {
  report_id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
  content: string;
  parent_id?: mongoose.Types.ObjectId; // For threaded comments
  created_at: Date;
  updated_at: Date;
  is_deleted: boolean;
}

const ReportCommentSchema = new Schema<IReportComment>({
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
  content: {
    type: String,
    required: true,
    maxlength: 1000,
    trim: true
  },
  parent_id: {
    type: Schema.Types.ObjectId,
    ref: 'ReportComment',
    default: null,
    index: true
  },
  created_at: {
    type: Date,
    default: Date.now,
    index: true
  },
  updated_at: {
    type: Date,
    default: Date.now
  },
  is_deleted: {
    type: Boolean,
    default: false,
    index: true
  }
});

// Indexes for better query performance
ReportCommentSchema.index({ report_id: 1, created_at: -1 });
ReportCommentSchema.index({ user_id: 1, created_at: -1 });
ReportCommentSchema.index({ parent_id: 1 });

export const ReportComment = mongoose.model<IReportComment>('ReportComment', ReportCommentSchema);

import mongoose, { Schema, Document } from 'mongoose';

export interface IReportLike extends Document {
  report_id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
  created_at: Date;
}

const ReportLikeSchema = new Schema<IReportLike>({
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
  created_at: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Compound index to prevent duplicate likes
ReportLikeSchema.index({ report_id: 1, user_id: 1 }, { unique: true });

export const ReportLike = mongoose.model<IReportLike>('ReportLike', ReportLikeSchema);

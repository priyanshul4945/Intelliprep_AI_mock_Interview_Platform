import mongoose from 'mongoose';

const interviewResponseSchema = new mongoose.Schema({
  interview: { type: mongoose.Schema.Types.ObjectId, ref: 'Interview', required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  sequence: { type: Number, required: true, min: 1, max: 100 },
  question: { type: String, required: true, trim: true, maxlength: 3000 },
  answer: { type: String, required: true, trim: true, maxlength: 12000 },
  transcript: { type: String, trim: true, maxlength: 12000, default: '' },
  answeredAt: { type: Date, default: Date.now },
  evaluation: { type: mongoose.Schema.Types.Mixed, default: null },
}, { timestamps: true, versionKey: false });

interviewResponseSchema.index({ interview: 1, sequence: 1 }, { unique: true });

const InterviewResponse = mongoose.model('InterviewResponse', interviewResponseSchema);
export default InterviewResponse;

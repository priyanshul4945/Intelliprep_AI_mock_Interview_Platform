import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema({
  interview: { type: mongoose.Schema.Types.ObjectId, ref: 'Interview', required: true, unique: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  overallScore: { type: Number, min: 0, max: 100, required: true },
  summary: { type: String, maxlength: 2000, default: '' },
  responseCount: { type: Number, min: 0, default: 0 },
  categoryScores: [{
    category: { type: String, required: true },
    score: { type: Number, min: 0, max: 100, required: true },
    notes: { type: String, maxlength: 2000, default: '' },
  }],
  strengths: [{ type: String, maxlength: 500 }],
  weaknesses: [{ type: String, maxlength: 500 }],
  recommendations: [{ type: String, maxlength: 1000 }],
  learningTopics: [{ type: String, maxlength: 200 }],
  generatedBy: { type: String, default: 'ai' },
}, { timestamps: true, versionKey: false });

const Feedback = mongoose.model('Feedback', feedbackSchema);
export default Feedback;

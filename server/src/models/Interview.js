import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  category: {
    type: String,
    required: true,
    enum: ['HR Interview', 'Technical Interview', 'Behavioral Interview', 'Coding Interview', 'System Design Interview', 'Communication Skills Interview'],
  },
  role: { type: String, required: true, trim: true, maxlength: 120 },
  level: { type: String, required: true, enum: ['Beginner', 'Fresher', 'Intermediate', 'Experienced'] },
  difficulty: { type: String, required: true, enum: ['Easy', 'Medium', 'Hard'] },
  duration: { type: Number, required: true, enum: [10, 20, 30, 45] },
  skills: { type: [String], default: [], validate: [(items) => items.length <= 40, 'You can select up to 40 skills.'] },
  jobDescription: { type: String, trim: true, maxlength: 5000, default: '' },
  status: { type: String, enum: ['draft', 'active', 'completed', 'abandoned'], default: 'draft', index: true },
  startedAt: { type: Date, default: null },
  endedAt: { type: Date, default: null },
  overallScore: { type: Number, min: 0, max: 100, default: null },
  openingLine: { type: String, trim: true, maxlength: 300, default: '' },
  currentQuestion: { type: String, trim: true, maxlength: 3000, default: '' },
  currentQuestionNumber: { type: Number, min: 0, max: 100, default: 0 },
  questionLimit: { type: Number, min: 1, max: 100, default: 6 },
}, { timestamps: true, versionKey: false });

interviewSchema.index({ user: 1, createdAt: -1 });

const Interview = mongoose.model('Interview', interviewSchema);
export default Interview;

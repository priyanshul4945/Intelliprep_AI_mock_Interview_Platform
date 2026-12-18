import mongoose from 'mongoose';
import User from '../models/User.js';
import Interview from '../models/Interview.js';
import InterviewResponse from '../models/InterviewResponse.js';
import Feedback from '../models/Feedback.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError, requireDatabase } from '../utils/httpError.js';
import { clearAuthCookie } from '../middleware/authMiddleware.js';

export const getProfile = asyncHandler(async (req, res) => {
  await requireDatabase();
  const user = await User.findById(req.user.id);
  if (!user) throw httpError(404, 'Account not found.');
  res.json({ success: true, user: user.toSafeJSON() });
});

export const updateProfile = asyncHandler(async (req, res) => {
  await requireDatabase();
  const allowed = ['name', 'targetRole', 'skills', 'experienceLevel', 'education', 'preferredRoles'];
  const updates = {};
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(req.body, key)) updates[key] = req.body[key];
  }
  if (typeof updates.name === 'string') updates.name = updates.name.trim();
  if (updates.name !== undefined && (updates.name.length < 2 || updates.name.length > 80)) {
    throw httpError(400, 'Name must contain between 2 and 80 characters.');
  }
  for (const listKey of ['skills', 'preferredRoles']) {
    if (updates[listKey] !== undefined) {
      if (!Array.isArray(updates[listKey]) || updates[listKey].length > 40 || updates[listKey].some((item) => typeof item !== 'string' || item.trim().length > 80)) {
        throw httpError(400, `${listKey} must be a list of up to 40 text values.`);
      }
      updates[listKey] = updates[listKey].map((item) => item.trim()).filter(Boolean);
    }
  }
  if (updates.targetRole !== undefined && (typeof updates.targetRole !== 'string' || updates.targetRole.length > 100)) throw httpError(400, 'Target role must be 100 characters or fewer.');
  if (updates.education !== undefined && (typeof updates.education !== 'string' || updates.education.length > 200)) throw httpError(400, 'Education must be 200 characters or fewer.');
  if (updates.experienceLevel !== undefined && !['', 'Beginner', 'Fresher', 'Intermediate', 'Experienced'].includes(updates.experienceLevel)) throw httpError(400, 'Select a valid experience level.');

  const user = await User.findByIdAndUpdate(req.user.id, { $set: updates }, { new: true, runValidators: true });
  if (!user) throw httpError(404, 'Account not found.');
  res.json({ success: true, message: 'Profile updated successfully.', user: user.toSafeJSON() });
});

export const getDashboard = asyncHandler(async (req, res) => {
  await requireDatabase();
  const userId = new mongoose.Types.ObjectId(req.user.id);
  const [counts, recentInterviews] = await Promise.all([
    Interview.aggregate([
      { $match: { user: userId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: 1 }, practiceMinutes: { $sum: { $cond: [{ $and: [{ $ne: ['$startedAt', null] }, { $ne: ['$endedAt', null] }] }, { $divide: [{ $subtract: ['$endedAt', '$startedAt'] }, 60000] }, 0] } }, averageScore: { $avg: '$overallScore' } } },
    ]),
    Interview.find({ user: userId }).sort({ createdAt: -1 }).limit(5).select('category role difficulty duration status startedAt endedAt overallScore createdAt'),
  ]);
  const summary = counts[0] || { total: 0, practiceMinutes: 0, averageScore: null };
  res.json({
    success: true,
    summary: {
      completedInterviews: summary.total,
      practiceMinutes: Math.round(summary.practiceMinutes || 0),
      averageScore: Number.isFinite(summary.averageScore) ? Math.round(summary.averageScore) : null,
    },
    recentInterviews,
  });
});

export const deleteAccount = asyncHandler(async (req, res) => {
  await requireDatabase();
  const interviews = await Interview.find({ user: req.user.id }).select('_id');
  const interviewIds = interviews.map((item) => item._id);
  await Promise.all([
    InterviewResponse.deleteMany({ user: req.user.id }),
    Feedback.deleteMany({ user: req.user.id }),
    Interview.deleteMany({ user: req.user.id }),
    User.findByIdAndDelete(req.user.id),
  ]);
  clearAuthCookie(res);
  res.json({ success: true, message: 'Account and associated interview data were deleted.', deletedInterviews: interviewIds.length });
});

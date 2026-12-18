import Interview from '../models/Interview.js';
import InterviewResponse from '../models/InterviewResponse.js';
import Feedback from '../models/Feedback.js';
import { generateFinalFeedback } from '../services/aiService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError, requireDatabase } from '../utils/httpError.js';

export const getFeedback = asyncHandler(async (req, res) => {
  await requireDatabase();
  const interview = await Interview.findOne({ _id: req.params.interviewId, user: req.user.id }).select('_id status');
  if (!interview) throw httpError(404, 'Interview session not found.');
  const feedback = await Feedback.findOne({ interview: interview._id, user: req.user.id });
  if (!feedback) throw httpError(404, 'No AI feedback report exists yet. Complete the interview and generate the report.');
  res.json({ success: true, feedback });
});

export const generateFeedback = asyncHandler(async (req, res) => {
  await requireDatabase();
  const interview = await Interview.findOne({ _id: req.params.interviewId, user: req.user.id });
  if (!interview) throw httpError(404, 'Interview session not found.');
  if (interview.status !== 'completed') throw httpError(409, 'Complete the interview before generating its final report.');

  const existing = await Feedback.findOne({ interview: interview._id, user: req.user.id });
  if (existing) return res.json({ success: true, message: 'AI feedback report already exists.', feedback: existing });

  const responses = await InterviewResponse.find({ interview: interview._id, user: req.user.id }).sort({ sequence: 1 }).lean();
  if (!responses.length) throw httpError(400, 'This interview has no saved answers to evaluate. Complete at least one question first.');

  const report = await generateFinalFeedback(interview, responses);
  const feedback = await Feedback.create({
    interview: interview._id,
    user: req.user.id,
    ...report,
    responseCount: responses.length,
  });
  interview.overallScore = report.overallScore;
  await interview.save();
  res.status(201).json({ success: true, message: 'AI feedback report generated.', feedback });
});

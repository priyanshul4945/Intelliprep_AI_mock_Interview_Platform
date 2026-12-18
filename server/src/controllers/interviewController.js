import Interview from '../models/Interview.js';
import InterviewResponse from '../models/InterviewResponse.js';
import { generateOpeningQuestion, evaluateAnswerAndGenerateNext } from '../services/aiService.js';
import { getQuestionLimit } from '../prompts/interviewPrompts.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError, requireDatabase } from '../utils/httpError.js';

const categories = ['HR Interview', 'Technical Interview', 'Behavioral Interview', 'Coding Interview', 'System Design Interview', 'Communication Skills Interview'];
const levels = ['Beginner', 'Fresher', 'Intermediate', 'Experienced'];
const difficulties = ['Easy', 'Medium', 'Hard'];
const durations = [10, 20, 30, 45];

export const createInterview = asyncHandler(async (req, res) => {
  await requireDatabase();
  const body = req.body || {};
  const role = String(body.role || '').trim();
  if (!categories.includes(body.category)) throw httpError(400, 'Select a valid interview category.');
  if (!role || role.length > 120) throw httpError(400, 'Enter a valid job role (up to 120 characters).');
  if (!levels.includes(body.level)) throw httpError(400, 'Select a valid experience level.');
  if (!difficulties.includes(body.difficulty)) throw httpError(400, 'Select a valid difficulty.');
  if (!durations.includes(Number(body.duration))) throw httpError(400, 'Duration must be 10, 20, 30, or 45 minutes.');
  if (body.skills !== undefined && !Array.isArray(body.skills)) throw httpError(400, 'Skills must be provided as a list.');
  const skills = Array.isArray(body.skills) ? body.skills : [];
  if (skills.length > 40 || skills.some((item) => typeof item !== 'string' || item.trim().length > 80)) throw httpError(400, 'Choose up to 40 valid skills.');
  if (body.jobDescription !== undefined && typeof body.jobDescription !== 'string') throw httpError(400, 'Job description must be text.');
  const jobDescription = String(body.jobDescription || '');
  if (jobDescription.length > 5000) throw httpError(400, 'Job description must be 5,000 characters or fewer.');

  const interview = await Interview.create({
    user: req.user.id,
    category: body.category,
    role,
    level: body.level,
    difficulty: body.difficulty,
    duration: Number(body.duration),
    skills: skills.map((skill) => skill.trim()).filter(Boolean),
    jobDescription,
    questionLimit: getQuestionLimit(Number(body.duration)),
  });
  res.status(201).json({ success: true, message: 'Interview session created.', interview });
});

export const listInterviews = asyncHandler(async (req, res) => {
  await requireDatabase();
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  const interviews = await Interview.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(limit);
  res.json({ success: true, interviews });
});

export const getInterview = asyncHandler(async (req, res) => {
  await requireDatabase();
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user.id });
  if (!interview) throw httpError(404, 'Interview session not found.');
  const responses = await InterviewResponse.find({ interview: interview._id }).sort({ sequence: 1 }).select('-user');
  res.json({ success: true, interview, responses });
});

export const startInterview = asyncHandler(async (req, res) => {
  await requireDatabase();
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user.id });
  if (!interview) throw httpError(404, 'Interview session not found.');
  if (interview.status === 'completed' || interview.status === 'abandoned') throw httpError(409, 'This interview session can no longer be started.');

  // Generate before changing status so a provider failure does not leave a blank active session.
  if (!interview.currentQuestion) {
    const opening = await generateOpeningQuestion(interview);
    if (interview.status === 'draft') {
      interview.status = 'active';
      interview.startedAt = new Date();
    }
    interview.openingLine = opening.opening;
    interview.currentQuestion = opening.question;
    interview.currentQuestionNumber = Math.max(1, interview.currentQuestionNumber || 1);
    interview.questionLimit = interview.questionLimit || getQuestionLimit(interview.duration);
    await interview.save();
  } else if (interview.status === 'draft') {
    interview.status = 'active';
    interview.startedAt = new Date();
    await interview.save();
  }

  res.json({ success: true, message: 'AI interview session started.', interview });
});

export const saveAnswer = asyncHandler(async (req, res) => {
  await requireDatabase();
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user.id });
  if (!interview) throw httpError(404, 'Interview session not found.');
  if (interview.status !== 'active') throw httpError(409, 'Start an active interview before saving an answer.');
  if (!interview.currentQuestion) throw httpError(409, 'There are no pending questions. End the interview to generate your report.');

  const sequence = Number(req.body.sequence);
  const answer = String(req.body.answer || '').trim();
  const transcript = String(req.body.transcript || '').trim();
  if (!Number.isInteger(sequence) || sequence !== interview.currentQuestionNumber) throw httpError(409, 'This question is no longer current. Refresh the interview room and try again.');
  if (!answer || answer.length > 12000) throw httpError(400, 'Answer is required and must be 12,000 characters or fewer.');
  if (transcript.length > 12000) throw httpError(400, 'Transcript must be 12,000 characters or fewer.');

  const previousResponses = await InterviewResponse.find({ interview: interview._id, sequence: { $lt: sequence } }).sort({ sequence: 1 }).select('-user').lean();
  const questionLimit = interview.questionLimit || getQuestionLimit(interview.duration);
  const elapsedMs = interview.startedAt ? Date.now() - new Date(interview.startedAt).getTime() : 0;
  const durationReached = elapsedMs >= Number(interview.duration) * 60_000;
  const remainingQuestionCount = Math.max(0, questionLimit - sequence);

  // One provider call scores the submitted answer and creates the adaptive next question.
  const aiResult = await evaluateAnswerAndGenerateNext({
    interview,
    previousResponses,
    currentAnswer: { question: interview.currentQuestion, answer },
    remainingQuestionCount: durationReached ? 0 : remainingQuestionCount,
  });

  const response = await InterviewResponse.findOneAndUpdate(
    { interview: interview._id, sequence },
    { $set: {
      user: req.user.id,
      question: interview.currentQuestion,
      answer,
      transcript,
      answeredAt: new Date(),
      evaluation: aiResult.evaluation,
    } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );

  interview.currentQuestion = aiResult.nextQuestion;
  interview.currentQuestionNumber = aiResult.nextQuestion ? sequence + 1 : sequence;
  await interview.save();

  res.status(201).json({
    success: true,
    message: 'Answer evaluated and saved.',
    response,
    nextQuestion: aiResult.nextQuestion,
    nextQuestionNumber: interview.currentQuestionNumber,
    questionLimit,
    shouldContinue: Boolean(aiResult.nextQuestion),
    durationReached,
  });
});

export const endInterview = asyncHandler(async (req, res) => {
  await requireDatabase();
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user.id });
  if (!interview) throw httpError(404, 'Interview session not found.');
  if (interview.status === 'completed') return res.json({ success: true, message: 'Interview already completed.', interview });
  if (interview.status !== 'active') throw httpError(409, 'Only an active interview can be completed.');
  interview.status = 'completed';
  interview.endedAt = new Date();
  interview.currentQuestion = '';
  await interview.save();
  res.json({ success: true, message: 'Interview completed. Generate your AI report to review your performance.', interview });
});

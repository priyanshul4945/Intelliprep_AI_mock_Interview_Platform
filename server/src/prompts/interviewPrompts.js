// Prompt policy is centralized in aiService.js. This module exports the rubric
// labels so controllers and report views can share a stable set of categories.
export const evaluationCategories = [
  'Technical Knowledge',
  'Communication',
  'Problem Solving',
  'Relevance',
  'Behavioral Skills',
  'Answer Quality',
];

export function getQuestionLimit(durationMinutes) {
  const limits = { 10: 4, 20: 6, 30: 8, 45: 10 };
  return limits[Number(durationMinutes)] || 6;
}

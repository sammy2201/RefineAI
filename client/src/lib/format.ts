import type { EvaluationRating } from '../types';

export const formatDate = (value: string, includeTime = false) =>
  new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...(includeTime ? { hour: 'numeric', minute: '2-digit' } : {}),
  }).format(new Date(value));

export const ratingLabel: Record<EvaluationRating, string> = {
  CORRECT: 'Correct',
  PARTIALLY_CORRECT: 'Partially correct',
  INCORRECT: 'Incorrect',
  INCOMPLETE: 'Incomplete',
  MISLEADING: 'Misleading',
};

import { EvaluationRating } from '@prisma/client';
import { prisma } from '../db/prisma.js';

const ratings = Object.values(EvaluationRating);
const percent = (part: number, total: number) => (total === 0 ? 0 : Math.round((part / total) * 1000) / 10);

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export async function getAnalyticsOverview() {
  const [responses, evaluations, pending, recent] = await Promise.all([
    prisma.aIResponse.count(),
    prisma.humanEvaluation.findMany({ select: { rating: true, reviewedAt: true } }),
    prisma.aIResponse.count({ where: { evaluations: { none: {} } } }),
    prisma.humanEvaluation.findMany({
      orderBy: { reviewedAt: 'desc' },
      take: 6,
      include: { aiResponse: { select: { id: true, prompt: true, model: true } } },
    }),
  ]);

  const latestByResponse = await prisma.aIResponse.findMany({
    select: {
      evaluations: { orderBy: { reviewedAt: 'desc' }, take: 1, select: { rating: true } },
      _count: { select: { revisions: true } },
    },
  });
  const approved = latestByResponse.filter(
    (item) => item.evaluations[0]?.rating === EvaluationRating.CORRECT,
  ).length;
  const corrected = latestByResponse.filter((item) => item._count.revisions > 0).length;
  const reviewed = latestByResponse.filter((item) => item.evaluations.length > 0).length;

  const trendMap = new Map<string, number>();
  for (const evaluation of evaluations) {
    const key = dateKey(evaluation.reviewedAt);
    trendMap.set(key, (trendMap.get(key) ?? 0) + 1);
  }
  const reviewTrend = Array.from(trendMap, ([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14);

  return {
    summary: {
      totalResponses: responses,
      pendingReview: pending,
      approved,
      requiringCorrection: corrected,
      reviewed,
      approvalRate: percent(approved, reviewed),
      correctionRate: percent(corrected, reviewed),
    },
    categoryDistribution: ratings.map((rating) => ({
      rating,
      count: evaluations.filter((evaluation) => evaluation.rating === rating).length,
    })),
    reviewTrend,
    recentActivity: recent,
  };
}

export async function getEvaluationAnalytics() {
  const evaluations = await prisma.humanEvaluation.findMany({
    select: { rating: true, feedback: true, reviewedAt: true, correctedContent: true },
  });
  const total = evaluations.length;
  const problemRatings = ratings.filter((rating) => rating !== EvaluationRating.CORRECT);
  const distribution = ratings.map((rating) => {
    const count = evaluations.filter((evaluation) => evaluation.rating === rating).length;
    return { rating, count, percentage: percent(count, total) };
  });
  const problems = problemRatings
    .map((rating) => ({
      problem: rating,
      count: evaluations.filter((evaluation) => evaluation.rating === rating).length,
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);

  const keywordBuckets = [
    { term: 'Factual accuracy', words: ['fact', 'accurate', 'incorrect', 'false', 'wrong'] },
    { term: 'Completeness', words: ['missing', 'incomplete', 'complete', 'omitted'] },
    { term: 'Clarity', words: ['clear', 'unclear', 'confusing', 'wording'] },
    { term: 'Tone', words: ['tone', 'harsh', 'friendly', 'professional'] },
  ];
  const feedbackTrends = keywordBuckets.map(({ term, words }) => ({
    term,
    count: evaluations.filter((evaluation) =>
      words.some((word) => evaluation.feedback.toLowerCase().includes(word)),
    ).length,
  }));

  return {
    totalEvaluations: total,
    distribution,
    problems,
    feedbackTrends,
    reviewedWithCorrections: evaluations.filter((evaluation) => evaluation.correctedContent).length,
  };
}

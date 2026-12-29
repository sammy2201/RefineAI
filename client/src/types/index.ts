export type EvaluationRating =
  | 'CORRECT'
  | 'PARTIALLY_CORRECT'
  | 'INCORRECT'
  | 'INCOMPLETE'
  | 'MISLEADING';

export interface HumanEvaluation {
  id: string;
  aiResponseId: string;
  rating: EvaluationRating;
  feedback: string;
  correctedContent: string | null;
  reviewedAt: string;
}

export interface ResponseRevision {
  id: string;
  aiResponseId: string;
  originalContent: string;
  revisedContent: string;
  revisionType: 'HUMAN_CORRECTION';
  createdAt: string;
}

export interface AIResponse {
  id: string;
  prompt: string;
  generatedContent: string;
  model: string;
  createdAt: string;
  updatedAt: string;
  evaluations: HumanEvaluation[];
  revisions?: ResponseRevision[];
  _count?: { revisions: number };
}

export interface PaginatedResponses {
  items: AIResponse[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

export interface AnalyticsOverview {
  summary: {
    totalResponses: number;
    pendingReview: number;
    approved: number;
    requiringCorrection: number;
    reviewed: number;
    approvalRate: number;
    correctionRate: number;
  };
  categoryDistribution: Array<{ rating: EvaluationRating; count: number }>;
  reviewTrend: Array<{ date: string; count: number }>;
  recentActivity: Array<
    HumanEvaluation & {
      aiResponse: { id: string; prompt: string; model: string };
    }
  >;
}

export interface EvaluationAnalytics {
  totalEvaluations: number;
  distribution: Array<{ rating: EvaluationRating; count: number; percentage: number }>;
  problems: Array<{ problem: EvaluationRating; count: number }>;
  feedbackTrends: Array<{ term: string; count: number }>;
  reviewedWithCorrections: number;
}

import axios from 'axios';
import type {
  AIResponse,
  AnalyticsOverview,
  EvaluationAnalytics,
  EvaluationRating,
  PaginatedResponses,
  ResponseRevision,
} from '../types';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
});

client.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const message = error.response?.data?.error?.message;
      if (typeof message === 'string') return Promise.reject(new Error(message));
    }
    return Promise.reject(error);
  },
);

export const api = {
  generate: async (prompt: string) =>
    (await client.post<{ data: AIResponse }>('/responses/generate', { prompt })).data.data,
  listResponses: async (params: {
    search?: string;
    status?: string;
    sort?: string;
    page?: number;
    limit?: number;
  }) =>
    (await client.get<{ data: PaginatedResponses }>('/responses', { params })).data.data,
  getResponse: async (id: string) =>
    (await client.get<{ data: AIResponse }>(`/responses/${id}`)).data.data,
  evaluate: async (
    id: string,
    evaluation: {
      rating: EvaluationRating;
      feedback: string;
      correctedContent?: string;
    },
  ) => (await client.post(`/responses/${id}/evaluate`, evaluation)).data.data,
  getRevisions: async (id: string) =>
    (await client.get<{ data: ResponseRevision[] }>(`/responses/${id}/revisions`)).data.data,
  overview: async () =>
    (await client.get<{ data: AnalyticsOverview }>('/analytics/overview')).data.data,
  evaluationAnalytics: async () =>
    (await client.get<{ data: EvaluationAnalytics }>('/analytics/evaluations')).data.data,
};

import type { Request, Response } from 'express';
import { getAnalyticsOverview, getEvaluationAnalytics } from '../services/analytics.service.js';

export async function overview(_request: Request, response: Response) {
  response.json({ data: await getAnalyticsOverview() });
}

export async function evaluations(_request: Request, response: Response) {
  response.json({ data: await getEvaluationAnalytics() });
}

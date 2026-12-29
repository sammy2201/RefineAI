import { Router } from 'express';
import * as controller from '../controllers/analytics.controller.js';
import { asyncHandler } from '../middleware/async-handler.js';

export const analyticsRouter = Router();

analyticsRouter.get('/overview', asyncHandler(controller.overview));
analyticsRouter.get('/evaluations', asyncHandler(controller.evaluations));

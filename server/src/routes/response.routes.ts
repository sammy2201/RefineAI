import { Router } from 'express';
import * as controller from '../controllers/response.controller.js';
import { asyncHandler } from '../middleware/async-handler.js';

export const responseRouter = Router();

responseRouter.post('/generate', asyncHandler(controller.generate));
responseRouter.get('/', asyncHandler(controller.list));
responseRouter.get('/:id/revisions', asyncHandler(controller.revisions));
responseRouter.post('/:id/evaluate', asyncHandler(controller.evaluate));
responseRouter.get('/:id', asyncHandler(controller.getOne));

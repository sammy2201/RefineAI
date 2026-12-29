import type { Request, Response } from 'express';
import {
  evaluateResponse,
  generateResponse,
  getResponse,
  getRevisions,
  listResponses,
} from '../services/response.service.js';
import {
  evaluateSchema,
  generateSchema,
  listQuerySchema,
} from '../validators/response.schemas.js';
import { z } from 'zod';

const idSchema = z.string().min(1);

export async function generate(request: Request, response: Response) {
  const input = generateSchema.parse(request.body);
  response.status(201).json({ data: await generateResponse(input.prompt) });
}

export async function list(request: Request, response: Response) {
  const options = listQuerySchema.parse(request.query);
  response.json({ data: await listResponses(options) });
}

export async function getOne(request: Request, response: Response) {
  response.json({ data: await getResponse(idSchema.parse(request.params.id)) });
}

export async function evaluate(request: Request, response: Response) {
  const input = evaluateSchema.parse(request.body);
  response
    .status(201)
    .json({ data: await evaluateResponse(idSchema.parse(request.params.id), input) });
}

export async function revisions(request: Request, response: Response) {
  response.json({ data: await getRevisions(idSchema.parse(request.params.id)) });
}

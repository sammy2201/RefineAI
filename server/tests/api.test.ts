import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const services = vi.hoisted(() => ({
  generateResponse: vi.fn(),
  listResponses: vi.fn(),
  getResponse: vi.fn(),
  evaluateResponse: vi.fn(),
  getRevisions: vi.fn(),
}));

vi.mock('../src/services/response.service.js', () => services);

import { app } from '../src/app.js';

describe('HumanLoop API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('reports service health', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({ status: 'ok', service: 'humanloop-api' });
  });

  it('validates generation input before calling the model service', async () => {
    const response = await request(app).post('/api/responses/generate').send({ prompt: ' ' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(services.generateResponse).not.toHaveBeenCalled();
  });

  it('persists and returns generated responses', async () => {
    const generated = {
      id: 'response-1',
      prompt: 'Explain atomic transactions.',
      generatedContent: 'A transaction applies as one atomic unit.',
      model: 'gpt-4.1-mini',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      evaluations: [],
      revisions: [],
    };
    services.generateResponse.mockResolvedValue(generated);

    const response = await request(app)
      .post('/api/responses/generate')
      .send({ prompt: 'Explain atomic transactions.' });

    expect(response.status).toBe(201);
    expect(response.body.data).toEqual(generated);
    expect(services.generateResponse).toHaveBeenCalledWith('Explain atomic transactions.');
  });

  it('accepts a human evaluation and correction', async () => {
    const result = {
      evaluation: { id: 'evaluation-1', rating: 'INCORRECT' },
      revision: { id: 'revision-1' },
    };
    services.evaluateResponse.mockResolvedValue(result);

    const response = await request(app).post('/api/responses/response-1/evaluate').send({
      rating: 'INCORRECT',
      feedback: 'The second statement is not accurate.',
      correctedContent: 'The corrected explanation.',
    });

    expect(response.status).toBe(201);
    expect(response.body.data).toEqual(result);
    expect(services.evaluateResponse).toHaveBeenCalledWith('response-1', {
      rating: 'INCORRECT',
      feedback: 'The second statement is not accurate.',
      correctedContent: 'The corrected explanation.',
    });
  });

  it('rejects unknown evaluation categories', async () => {
    const response = await request(app).post('/api/responses/response-1/evaluate').send({
      rating: 'EXCELLENT',
      feedback: 'Looks good.',
    });

    expect(response.status).toBe(400);
    expect(services.evaluateResponse).not.toHaveBeenCalled();
  });

  it('returns a structured response for unknown routes', async () => {
    const response = await request(app).get('/api/unknown');

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });
});

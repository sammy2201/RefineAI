import { Prisma } from '@prisma/client';
import { prisma } from '../db/prisma.js';
import { AppError } from '../lib/errors.js';
import { generateModelContent } from './model.service.js';

export async function generateResponse(prompt: string) {
  const generated = await generateModelContent(prompt);
  return prisma.aIResponse.create({
    data: {
      prompt,
      generatedContent: generated.content,
      model: generated.model,
    },
    include: { evaluations: true, revisions: true },
  });
}

type ListOptions = {
  search: string;
  status: string;
  sort: 'newest' | 'oldest';
  page: number;
  limit: number;
};

export async function listResponses(options: ListOptions) {
  const where: Prisma.AIResponseWhereInput = {};
  if (options.search) {
    where.OR = [
      { prompt: { contains: options.search, mode: 'insensitive' } },
      { generatedContent: { contains: options.search, mode: 'insensitive' } },
    ];
  }
  if (options.status === 'PENDING') {
    where.evaluations = { none: {} };
  } else if (options.status !== 'ALL') {
    const evaluated = await prisma.humanEvaluation.findMany({
      orderBy: { reviewedAt: 'desc' },
      select: { aiResponseId: true, rating: true },
    });
    const latestByResponse = new Map<string, string>();
    for (const evaluation of evaluated) {
      if (!latestByResponse.has(evaluation.aiResponseId)) {
        latestByResponse.set(evaluation.aiResponseId, evaluation.rating);
      }
    }
    where.id = {
      in: [...latestByResponse]
        .filter(([, rating]) => rating === options.status)
        .map(([responseId]) => responseId),
    };
  }

  const [items, total] = await prisma.$transaction([
    prisma.aIResponse.findMany({
      where,
      orderBy: { createdAt: options.sort === 'newest' ? 'desc' : 'asc' },
      skip: (options.page - 1) * options.limit,
      take: options.limit,
      include: {
        evaluations: { orderBy: { reviewedAt: 'desc' }, take: 1 },
        _count: { select: { revisions: true } },
      },
    }),
    prisma.aIResponse.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      pages: Math.max(1, Math.ceil(total / options.limit)),
    },
  };
}

export async function getResponse(id: string) {
  const response = await prisma.aIResponse.findUnique({
    where: { id },
    include: {
      evaluations: { orderBy: { reviewedAt: 'desc' } },
      revisions: { orderBy: { createdAt: 'desc' } },
    },
  });
  if (!response) throw new AppError(404, 'Response not found.', 'RESPONSE_NOT_FOUND');
  return response;
}

type EvaluationInput = {
  rating: 'CORRECT' | 'PARTIALLY_CORRECT' | 'INCORRECT' | 'INCOMPLETE' | 'MISLEADING';
  feedback: string;
  correctedContent?: string;
};

export async function evaluateResponse(id: string, input: EvaluationInput) {
  return prisma.$transaction(async (transaction) => {
    const response = await transaction.aIResponse.findUnique({ where: { id } });
    if (!response) throw new AppError(404, 'Response not found.', 'RESPONSE_NOT_FOUND');

    const evaluation = await transaction.humanEvaluation.create({
      data: {
        aiResponseId: id,
        rating: input.rating,
        feedback: input.feedback,
        correctedContent: input.correctedContent,
      },
    });
    let revision = null;
    if (input.correctedContent) {
      revision = await transaction.responseRevision.create({
        data: {
          aiResponseId: id,
          originalContent: response.generatedContent,
          revisedContent: input.correctedContent,
        },
      });
    }
    await transaction.aIResponse.update({
      where: { id },
      data: { updatedAt: new Date() },
    });
    return { evaluation, revision };
  });
}

export async function getRevisions(id: string) {
  const response = await prisma.aIResponse.findUnique({ where: { id }, select: { id: true } });
  if (!response) throw new AppError(404, 'Response not found.', 'RESPONSE_NOT_FOUND');
  return prisma.responseRevision.findMany({
    where: { aiResponseId: id },
    orderBy: { createdAt: 'desc' },
  });
}

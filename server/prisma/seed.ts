import { EvaluationRating, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const count = await prisma.aIResponse.count();
  if (count > 0) return;

  const examples = [
    {
      prompt: 'What are the benefits of human-in-the-loop response evaluation?',
      generatedContent:
        'Human-in-the-loop evaluation combines automated scale with human judgment. Reviewers can identify factual errors, tone issues, missing context, and edge cases that automated metrics may miss. Their feedback supports safer iteration and measurable quality improvements.',
      rating: EvaluationRating.CORRECT,
      feedback: 'Clear, accurate, and directly answers the question.',
      correctedContent: null,
    },
    {
      prompt: 'Explain PostgreSQL transactions in two sentences.',
      generatedContent:
        'A transaction groups operations so they are performed together. PostgreSQL commits every statement immediately, so failed statements cannot affect earlier statements.',
      rating: EvaluationRating.INCORRECT,
      feedback: 'The second sentence confuses autocommit behavior with an explicit transaction.',
      correctedContent:
        'A transaction groups multiple operations into one atomic unit of work. PostgreSQL guarantees that an explicit transaction either commits all of its changes or rolls them all back when aborted.',
    },
    {
      prompt: 'Give three practical tips for reviewing generated content.',
      generatedContent:
        'Check factual claims against reliable sources, verify that the response directly addresses the request, and look for missing context or potentially misleading wording.',
      rating: EvaluationRating.CORRECT,
      feedback: 'Useful and complete.',
      correctedContent: null,
    },
  ];

  for (const [index, example] of examples.entries()) {
    const response = await prisma.aIResponse.create({
      data: {
        prompt: example.prompt,
        generatedContent: example.generatedContent,
        model: 'gpt-4.1-mini',
        createdAt: new Date(Date.now() - index * 86_400_000),
      },
    });
    await prisma.humanEvaluation.create({
      data: {
        aiResponseId: response.id,
        rating: example.rating,
        feedback: example.feedback,
        correctedContent: example.correctedContent,
      },
    });
    if (example.correctedContent) {
      await prisma.responseRevision.create({
        data: {
          aiResponseId: response.id,
          originalContent: response.generatedContent,
          revisedContent: example.correctedContent,
        },
      });
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

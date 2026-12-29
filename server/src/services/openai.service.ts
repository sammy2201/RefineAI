import OpenAI from 'openai';
import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';

let client: OpenAI | undefined;

export async function generateAIContent(prompt: string) {
  if (!env.OPENAI_API_KEY) {
    throw new AppError(
      503,
      'AI generation is not configured. Add OPENAI_API_KEY to the server environment.',
      'OPENAI_NOT_CONFIGURED',
    );
  }

  client ??= new OpenAI({ apiKey: env.OPENAI_API_KEY });
  try {
    const completion = await client.responses.create({
      model: env.OPENAI_MODEL,
      input: [
        {
          role: 'system',
          content:
            'Answer clearly, accurately, and concisely. Never claim certainty for information you cannot verify.',
        },
        { role: 'user', content: prompt },
      ],
    });
    const content = completion.output_text.trim();
    if (!content) {
      throw new AppError(502, 'The AI provider returned an empty response.', 'OPENAI_EMPTY_RESPONSE');
    }
    return { content, model: completion.model ?? env.OPENAI_MODEL };
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error('OpenAI generation failed', error);
    throw new AppError(502, 'The AI provider could not generate a response.', 'OPENAI_REQUEST_FAILED');
  }
}

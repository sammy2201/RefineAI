import OpenAI from 'openai';
import { modelApiKey, modelName } from '../config/env.js';
import { AppError } from '../lib/errors.js';

let client: OpenAI | undefined;

export async function generateModelContent(prompt: string) {
  if (!modelApiKey) {
    throw new AppError(
      503,
      'Response generation is not configured. Add the provider key to the server environment.',
      'MODEL_NOT_CONFIGURED',
    );
  }

  client ??= new OpenAI({ apiKey: modelApiKey });
  try {
    const completion = await client.responses.create({
      model: modelName,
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
      throw new AppError(502, 'The model provider returned an empty response.', 'MODEL_EMPTY_RESPONSE');
    }
    return { content, model: completion.model ?? modelName };
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error('Model generation failed', error);
    throw new AppError(502, 'The model provider could not generate a response.', 'MODEL_REQUEST_FAILED');
  }
}

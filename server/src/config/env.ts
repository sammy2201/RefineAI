import { config } from 'dotenv';
import { resolve } from 'node:path';
import { z } from 'zod';

config({ path: resolve(process.cwd(), '.env') });
config({ path: resolve(process.cwd(), '../.env') });

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  SERVER_PORT: z.coerce.number().int().positive().default(4000),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1).default('postgresql://refine-ai:refine-ai@localhost:5432/refine-ai'),
  MODEL_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  MODEL_NAME: z.string().optional(),
  OPENAI_MODEL: z.string().optional(),
  LOG_LEVEL: z.enum(['combined', 'dev']).default('dev'),
});

export const env = schema.parse(process.env);
export const modelApiKey = env.MODEL_API_KEY || env.OPENAI_API_KEY || '';
export const modelName = env.MODEL_NAME || env.OPENAI_MODEL || 'gpt-4.1-mini';

process.env.DATABASE_URL ??= env.DATABASE_URL;

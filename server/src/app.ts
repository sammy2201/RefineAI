import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/error-handler.js';
import { analyticsRouter } from './routes/analytics.routes.js';
import { responseRouter } from './routes/response.routes.js';

export const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(
  cors({
    origin: env.CLIENT_URL.split(',').map((origin) => origin.trim()),
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan(env.LOG_LEVEL));

app.get('/api/health', (_request, response) => {
  response.json({ data: { status: 'ok', service: 'humanloop-api' } });
});
app.use('/api/responses', responseRouter);
app.use('/api/analytics', analyticsRouter);

const clientDirectory = resolve(process.cwd(), 'public');
const clientIndex = resolve(clientDirectory, 'index.html');

if (existsSync(clientIndex)) {
  app.use(express.static(clientDirectory));
  app.get('*', (request, response, next) => {
    if (request.path.startsWith('/api/')) {
      next();
      return;
    }
    response.sendFile(clientIndex);
  });
}

app.use(notFound);
app.use(errorHandler);

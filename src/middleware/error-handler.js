import { HttpError } from './http-error.js';
import { env } from '../config/env.js';

export function errorHandler(error, _req, res, _next) {
  if (res.headersSent) return;

  if (error instanceof HttpError) {
    const payload = {
      error: {
        code: error.code,
        message: error.message
      }
    };
    if (error.details) payload.error.details = error.details;
    return res.status(error.status).json(payload);
  }

  // Invalid JSON sent to express.json().
  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: { code: 'INVALID_JSON', message: 'Request body contains invalid JSON' }
    });
  }

  console.error('Unhandled request error:', error);
  return res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
      ...(env.nodeEnv === 'development' ? { details: error.message } : {})
    }
  });
}

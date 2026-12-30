import { HttpError } from './http-error.js';

export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(new HttpError(400, 'VALIDATION_ERROR', 'Request body validation failed', result.error.issues));
    }
    req.validatedBody = result.data;
    next();
  };
}

export function validateQuery(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      return next(new HttpError(400, 'VALIDATION_ERROR', 'Query parameter validation failed', result.error.issues));
    }
    req.validatedQuery = result.data;
    next();
  };
}

export function validateId(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.params.id);
    if (!result.success) {
      return next(new HttpError(400, 'INVALID_NOTE_ID', 'Note ID must be a positive integer'));
    }
    req.validatedId = result.data;
    next();
  };
}

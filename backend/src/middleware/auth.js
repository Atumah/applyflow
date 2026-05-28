import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

export function authenticate(req, _res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new AppError('Unauthorized', 401));
  }
  try {
    const payload = jwt.verify(header.slice(7), env.jwtSecret);
    req.userId = payload.sub;
    next();
  } catch {
    next(new AppError('Invalid token', 401));
  }
}

import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { env } from '../config/env.js';

fs.mkdirSync(env.uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, env.uploadsDir);
  },
  filename: (_req, file, cb) => {
    const safeBase = path.basename(file.originalname).replace(/[^\w.-]+/g, '_');
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}-${safeBase}`;
    cb(null, unique);
  },
});

const ALLOWED_MIME = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
]);

const ALLOWED_EXT = /\.(pdf|docx|txt)$/i;

export const resumeUpload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok =
      ALLOWED_MIME.has(file.mimetype) || ALLOWED_EXT.test(file.originalname || '');
    if (ok) cb(null, true);
    else cb(new Error('Only PDF, DOCX, and TXT resumes are allowed'));
  },
});

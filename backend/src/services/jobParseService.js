import * as cheerio from 'cheerio';
import { AppError } from '../utils/errors.js';

const URL_FETCH_TIMEOUT_MS = 15000;

function collapseWhitespace(text) {
  return text.replace(/\s+/g, ' ').trim();
}

function extractJobFields(plainText, hintTitle = '') {
  const lines = plainText
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 2 && l.length < 200);

  let title = hintTitle;
  let company = '';
  let location = '';
  let salaryRange = '';

  for (const line of lines.slice(0, 30)) {
    const atMatch = line.match(/^(.+?)\s+at\s+(.+)$/i);
    if (atMatch && !title) {
      title = atMatch[1].trim();
      company = atMatch[2].trim();
      continue;
    }
    if (!company && /^(company|employer)\s*:/i.test(line)) {
      company = line.replace(/^[^:]+:\s*/i, '').trim();
    }
    if (!location && /^(location|office)\s*:/i.test(line)) {
      location = line.replace(/^[^:]+:\s*/i, '').trim();
    }
    if (!salaryRange && /salary|compensation|\$\d/i.test(line)) {
      salaryRange = line.slice(0, 120);
    }
  }

  if (!title && lines[0]) title = lines[0];
  if (!company && lines[1] && lines[1] !== title) company = lines[1];

  return {
    title: title || 'Untitled role',
    company: company || 'Unknown company',
    location: location || null,
    salaryRange: salaryRange || null,
  };
}

export function parsePageText(text, sourceUrl) {
  const looksLikeHtml = /<html|<body|<article|<main/i.test(text);
  let plain = text;
  let hintTitle = '';

  if (looksLikeHtml) {
    const $ = cheerio.load(text);
    $('script, style, noscript, svg').remove();
    hintTitle =
      $('h1').first().text().trim() ||
      $('[data-testid="job-title"]').text().trim() ||
      $('title').text().trim();
    plain = collapseWhitespace($('body').text() || $.root().text());
  } else {
    plain = collapseWhitespace(text);
    const firstLine = text.split('\n').map((l) => l.trim()).find(Boolean);
    hintTitle = firstLine || '';
  }

  if (plain.length < 40) {
    throw new AppError('Job description is too short to parse', 422);
  }

  const fields = extractJobFields(plain, hintTitle);

  return {
    company: fields.company,
    title: fields.title,
    description: plain.slice(0, 20000),
    location: fields.location,
    salaryRange: fields.salaryRange,
    sourceUrl: sourceUrl || null,
    importedFrom: sourceUrl ? 'url' : 'text',
  };
}

export function importFromText(text) {
  if (!text?.trim()) {
    throw new AppError('Job text is required', 400);
  }
  return parsePageText(text.trim());
}

export async function importFromUrl(url) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'ApplyFlow/1.0 (+https://applyflow.local)',
        Accept: 'text/html,application/xhtml+xml',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(URL_FETCH_TIMEOUT_MS),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const html = await res.text();
    if (!html?.trim()) {
      throw new Error('Empty response');
    }

    return parsePageText(html, url);
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError('Could not import job from URL. Paste the job text instead.', 422, 'URL_IMPORT_FAILED');
  }
}

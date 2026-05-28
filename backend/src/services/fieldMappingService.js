import * as ollama from './ollamaService.js';

const HEURISTIC_KEYS = [
  'firstName',
  'lastName',
  'fullName',
  'email',
  'phone',
  'linkedin',
  'website',
  'location',
  'city',
  'country',
];

function extractFromResume(resume, userName) {
  const text = resume?.rawText || '';
  const map = {};

  if (userName) {
    map.fullName = userName;
    const parts = userName.trim().split(/\s+/);
    if (parts[0]) map.firstName = parts[0];
    if (parts.length > 1) map.lastName = parts.slice(1).join(' ');
  }

  const email = text.match(/[\w.+-]+@[\w.-]+\.\w{2,}/)?.[0];
  if (email) map.email = email;

  const phone = text.match(/(?:\+?\d{1,3}[\s.-]?)?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}/)?.[0];
  if (phone) map.phone = phone.trim();

  const linkedin = text.match(/linkedin\.com\/in\/[\w-]+/i)?.[0];
  if (linkedin) map.linkedin = linkedin.startsWith('http') ? linkedin : `https://${linkedin}`;

  const website = text.match(/https?:\/\/(?!linkedin)[\w./-]+/i)?.[0];
  if (website) map.website = website;

  if (resume?.summary) {
    const loc = resume.summary.match(/(?:based in|located in)\s+([A-Za-z\s,]+)/i)?.[1];
    if (loc) map.location = loc.trim();
  }

  return map;
}

function pickRequestedFields(map, fields) {
  if (!fields?.length) return map;
  const out = {};
  for (const key of fields) {
    if (map[key] !== undefined) out[key] = map[key];
  }
  return out;
}

function parseJsonMap(raw) {
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
  }
}

export async function buildFieldMap({ resume, job, fields = [], userName, pageText }) {
  const heuristic = extractFromResume(resume, userName);

  if (!fields.length) {
    return { map: heuristic, source: 'heuristic' };
  }

  const available = await ollama.isAvailable();
  if (available) {
    try {
      const prompt = `Given this resume and job posting, return ONLY a JSON object mapping these form field keys to suggested string values: ${fields.join(', ')}.

Resume:
${(resume?.rawText || resume?.summary || '').slice(0, 3000)}

Job (${job?.title || 'role'} at ${job?.company || 'company'}):
${(pageText || job?.description || '').slice(0, 2000)}

Use empty string when unknown. JSON only.`;

      const raw = await ollama.complete(prompt);
      const parsed = parseJsonMap(raw);
      if (parsed && typeof parsed === 'object') {
        const merged = { ...heuristic, ...parsed };
        return {
          map: pickRequestedFields(merged, fields),
          source: 'ollama',
        };
      }
    } catch {
      /* heuristic fallback */
    }
  }

  return {
    map: pickRequestedFields(heuristic, fields),
    source: 'heuristic',
  };
}

export { HEURISTIC_KEYS };

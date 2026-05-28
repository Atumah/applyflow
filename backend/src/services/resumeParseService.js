import fs from 'fs/promises';
import path from 'path';
import mammoth from 'mammoth';

const PDF_MIME = 'application/pdf';
const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

async function parsePdf(buffer) {
  const pdfParse = (await import('pdf-parse')).default;
  const result = await pdfParse(buffer);
  return result.text || '';
}

async function parseDocx(buffer) {
  const result = await mammoth.extractRawText({ buffer });
  return result.value || '';
}

function splitSections(rawText) {
  const text = rawText.replace(/\r\n/g, '\n');
  const skillsMatch = text.match(/(?:skills|technologies)\s*[:\n]([\s\S]{0,800})/i);
  const experienceMatch = text.match(/(?:experience|work history)\s*[:\n]([\s\S]{0,4000})/i);
  const educationMatch = text.match(/(?:education)\s*[:\n]([\s\S]{0,2000})/i);
  const summaryMatch = text.match(/(?:summary|profile|about)\s*[:\n]([\s\S]{0,1200})/i);

  const skillsRaw = skillsMatch?.[1] || '';
  const skills = skillsRaw
    .split(/[,;\n|•·]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1 && s.length < 60)
    .slice(0, 40);

  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const title = lines[0]?.slice(0, 120) || 'Resume';

  return {
    title,
    summary: summaryMatch?.[1]?.trim().slice(0, 2000) || lines.slice(1, 4).join(' ').slice(0, 500),
    skills: skills.length ? skills : guessSkills(text),
    experienceText: experienceMatch?.[1]?.trim().slice(0, 8000) || text.slice(0, 4000),
    educationText: educationMatch?.[1]?.trim().slice(0, 3000) || '',
    rawText: text.slice(0, 50000),
  };
}

function guessSkills(text) {
  const common = [
    'JavaScript',
    'TypeScript',
    'Python',
    'React',
    'Node',
    'SQL',
    'AWS',
    'Docker',
    'Kubernetes',
    'Java',
    'Go',
    'Rust',
    'C++',
    'Leadership',
    'Agile',
  ];
  const lower = text.toLowerCase();
  return common.filter((s) => lower.includes(s.toLowerCase())).slice(0, 12);
}

export async function parseResumeFile(filePath, mimeType) {
  const ext = path.extname(filePath).toLowerCase();
  const buffer = await fs.readFile(filePath);

  let rawText = '';
  if (mimeType === PDF_MIME || ext === '.pdf') {
    rawText = await parsePdf(buffer);
  } else if (mimeType === DOCX_MIME || ext === '.docx') {
    rawText = await parseDocx(buffer);
  } else if (mimeType === 'text/plain' || ext === '.txt') {
    rawText = buffer.toString('utf8');
  } else {
    throw new Error(`Unsupported resume format: ${mimeType || ext}`);
  }

  if (!rawText.trim()) {
    throw new Error('Could not extract text from resume file');
  }

  return splitSections(rawText);
}

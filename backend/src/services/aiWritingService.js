import * as ollama from './ollamaService.js';
import { draftCoverLetter } from './coverLetterService.js';

function buildCoverPrompt({ candidateName, job, resume, matchedTerms }) {
  return `Write a professional cover letter for ${candidateName || 'the candidate'} applying to ${job.title} at ${job.company}.

Job description excerpt:
${job.description.slice(0, 2500)}

Resume summary:
${resume?.summary || ''}

Key skills: ${(resume?.skills || []).join(', ')}
Matched terms from job: ${matchedTerms.join(', ')}

Write only the letter body (greeting through sign-off). No markdown.`;
}

function buildMotivationPrompt({ candidateName, job, resume, pageText }) {
  const jobContext = pageText?.trim() || job.description;
  return `Write a concise motivation letter (200-350 words) for ${candidateName || 'the candidate'} interested in ${job.title} at ${job.company}.

Context from job page:
${jobContext.slice(0, 3000)}

Candidate background:
${resume?.summary || ''}
Experience: ${(resume?.experienceText || '').slice(0, 1500)}

Write only the letter text. No markdown.`;
}

export async function generateCoverLetter({ candidateName, job, resume, matchedTerms = [] }) {
  const available = await ollama.isAvailable();
  if (available) {
    try {
      const body = await ollama.chat([
        {
          role: 'system',
          content: 'You are a career coach writing tailored job application letters.',
        },
        {
          role: 'user',
          content: buildCoverPrompt({ candidateName, job, resume, matchedTerms }),
        },
      ]);
      if (body.length > 80) {
        return { title: `Cover letter — ${job.company}`, body, source: 'ollama' };
      }
    } catch {
      /* fall through to template */
    }
  }

  const draft = draftCoverLetter({
    candidateName,
    jobTitle: job.title,
    company: job.company,
    resumeSummary: resume?.summary,
    matchedTerms,
  });
  return { ...draft, source: 'template' };
}

export async function generateMotivation({ candidateName, job, resume, pageText }) {
  const available = await ollama.isAvailable();
  if (available) {
    try {
      const body = await ollama.chat([
        {
          role: 'system',
          content: 'You write clear, authentic motivation letters for job applications.',
        },
        {
          role: 'user',
          content: buildMotivationPrompt({ candidateName, job, resume, pageText }),
        },
      ]);
      if (body.length > 80) {
        return { title: `Motivation — ${job.company}`, body, source: 'ollama' };
      }
    } catch {
      /* fall through */
    }
  }

  const draft = draftCoverLetter({
    candidateName,
    jobTitle: job.title,
    company: job.company,
    resumeSummary: resume?.summary,
    matchedTerms: resume?.skills?.slice(0, 5) || [],
  });
  return {
    title: `Motivation — ${job.company}`,
    body: draft.body.replace(/cover letter/gi, 'motivation letter'),
    source: 'template',
  };
}

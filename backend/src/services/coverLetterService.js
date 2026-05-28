const OPENERS = [
  'I am excited to apply for the {title} role at {company}.',
  'With a strong background aligned to your {title} opening, I am writing to express my interest in joining {company}.',
];

const CLOSERS = [
  'Thank you for considering my application. I would welcome the opportunity to discuss how I can contribute to your team.',
  'I look forward to hearing from you and am happy to provide additional materials upon request.',
];

export function draftCoverLetter({ candidateName, jobTitle, company, resumeSummary, matchedTerms = [] }) {
  const opener = OPENERS[Math.floor(Math.random() * OPENERS.length)]
    .replace('{title}', jobTitle)
    .replace('{company}', company);

  const skillsLine =
    matchedTerms.length > 0
      ? `My experience includes strengths in ${matchedTerms.slice(0, 5).join(', ')}, which map closely to your posting.`
      : 'My background aligns well with the responsibilities outlined in your job description.';

  const body = `${opener}

${skillsLine}

${resumeSummary || 'I bring hands-on experience delivering results in fast-paced environments and collaborating across teams.'}

${CLOSERS[0]}

Best regards,
${candidateName || 'Applicant'}`;

  return { title: `Cover letter — ${company}`, body };
}

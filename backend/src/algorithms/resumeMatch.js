/**
 * Cosine similarity between resume and job description term vectors.
 */

const STOP = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does',
  'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must', 'shall', 'can',
  'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'our',
  'your', 'their', 'as', 'by', 'from', 'up', 'about', 'into', 'through', 'during', 'before',
  'after', 'above', 'below', 'between', 'under', 'again', 'further', 'then', 'once',
]);

export function tokenize(text) {
  if (!text || typeof text !== 'string') return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP.has(t));
}

export function termFrequency(tokens) {
  const tf = new Map();
  for (const t of tokens) {
    tf.set(t, (tf.get(t) || 0) + 1);
  }
  return tf;
}

export function buildVector(tf, vocabulary) {
  const vec = new Array(vocabulary.length).fill(0);
  for (let i = 0; i < vocabulary.length; i++) {
    vec[i] = tf.get(vocabulary[i]) || 0;
  }
  return vec;
}

export function cosineSimilarity(a, b) {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Score resume text against a job description (0–1).
 */
export function scoreResumeAgainstJob(resumeText, jobDescription) {
  const resumeTokens = tokenize(resumeText);
  const jobTokens = tokenize(jobDescription);
  if (!resumeTokens.length || !jobTokens.length) return 0;

  const resumeTf = termFrequency(resumeTokens);
  const jobTf = termFrequency(jobTokens);
  const vocab = [...new Set([...resumeTf.keys(), ...jobTf.keys()])].sort();

  const resumeVec = buildVector(resumeTf, vocab);
  const jobVec = buildVector(jobTf, vocab);

  const similarity = cosineSimilarity(resumeVec, jobVec);

  const resumeSet = new Set(resumeTf.keys());
  const jobSet = new Set(jobTf.keys());
  let overlap = 0;
  for (const term of jobSet) {
    if (resumeSet.has(term)) overlap++;
  }
  const overlapRatio = jobSet.size ? overlap / jobSet.size : 0;

  return Math.min(1, similarity * 0.7 + overlapRatio * 0.3);
}

export function matchBreakdown(resumeText, jobDescription) {
  const score = scoreResumeAgainstJob(resumeText, jobDescription);
  const jobTokens = tokenize(jobDescription);
  const resumeSet = new Set(tokenize(resumeText));
  const matched = [...new Set(jobTokens)].filter((t) => resumeSet.has(t)).slice(0, 20);
  const missing = [...new Set(jobTokens)].filter((t) => !resumeSet.has(t)).slice(0, 15);
  return { score, matchedTerms: matched, missingTerms: missing };
}

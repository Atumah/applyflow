import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const PASSWORD = 'Password123!';

const DEMO_USER = {
  email: 'alex@applyflow.demo',
  name: 'Alex Morgan',
};

const RESUME = {
  title: 'Senior Full-Stack Engineer',
  summary:
    'Full-stack engineer with 6+ years building React, Node.js, and PostgreSQL products. Led API design, CI/CD, and mentor programs.',
  skills: [
    'javascript',
    'typescript',
    'react',
    'node',
    'express',
    'postgresql',
    'prisma',
    'redis',
    'docker',
    'aws',
    'system design',
    'agile',
  ],
  experienceText:
    'TechCorp — Senior Engineer 2021–present: React dashboards, Node APIs, Postgres. StartupXYZ — Full-stack 2018–2021: MVP delivery, hiring loops.',
  educationText: 'B.S. Computer Science, State University',
  rawText:
    'Senior Full-Stack Engineer javascript typescript react node express postgresql prisma redis docker aws system design agile TechCorp StartupXYZ',
};

const JOBS = [
  {
    company: 'Nimbus Labs',
    title: 'Senior Frontend Engineer',
    description:
      'React TypeScript frontend. Design systems, performance, accessibility. Node collaboration. PostgreSQL awareness. Agile teams.',
    url: 'https://careers.nimbuslabs.io/jobs/frontend-senior',
    location: 'Remote US',
    salaryRange: '$140k–$175k',
    status: 'INTERVIEW',
  },
  {
    company: 'Vertex AI',
    title: 'Full-Stack Engineer',
    description:
      'Build customer-facing dashboards in React. Node.js Express APIs. PostgreSQL Prisma. Redis caching. Docker CI/CD.',
    url: 'https://jobs.vertexai.com/fullstack',
    location: 'San Francisco, CA',
    salaryRange: '$150k–$190k',
    status: 'APPLIED',
  },
  {
    company: 'Orbit Health',
    title: 'Software Engineer II',
    description:
      'Healthcare platform. React, Node, PostgreSQL. HIPAA-aware engineering. Integration testing. On-call rotation.',
    url: 'https://orbithealth.com/careers/se2',
    location: 'Austin, TX',
    salaryRange: '$125k–$155k',
    status: 'WISHLIST',
  },
  {
    company: 'Stripe',
    title: 'Backend Engineer',
    description:
      'Distributed systems, Java or Ruby preferred. API design, observability, rate limiting. Not a frontend-heavy role.',
    url: 'https://stripe.com/jobs/backend',
    location: 'Remote',
    salaryRange: '$180k–$220k',
    status: 'REJECTED',
  },
  {
    company: 'Flowstack',
    title: 'Staff Engineer',
    description:
      'Lead architecture for React Node PostgreSQL stack. Mentor engineers. Redis queues. System design interviews.',
    url: 'https://flowstack.dev/careers/staff',
    location: 'New York, NY',
    salaryRange: '$190k–$230k',
    status: 'OFFER',
  },
  {
    company: 'DataPulse',
    title: 'React Developer',
    description:
      'React hooks, TypeScript, Tailwind. REST APIs. Unit tests Vitest. Collaborate with product designers.',
    url: 'https://datapulse.io/jobs/react',
    location: 'Remote',
    status: 'WISHLIST',
  },
];

async function main() {
  console.log('Seeding ApplyFlow...');

  await prisma.autoApplyAudit.deleteMany();
  await prisma.followUpReminder.deleteMany();
  await prisma.coverLetter.deleteMany();
  await prisma.interviewPrep.deleteMany();
  await prisma.jobApplication.deleteMany();
  await prisma.job.deleteMany();
  await prisma.resumeProfile.deleteMany();
  await prisma.applyRule.deleteMany();
  await prisma.autoApplyConsent.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash(PASSWORD, 12);
  const user = await prisma.user.create({
    data: { email: DEMO_USER.email, name: DEMO_USER.name, passwordHash },
  });

  await prisma.resumeProfile.create({
    data: { userId: user.id, ...RESUME, isPrimary: true },
  });

  await prisma.applyRule.create({
    data: {
      userId: user.id,
      name: 'Default safeguards',
      enabled: true,
      maxPerDay: 5,
      minMatch: 0.55,
      allowedDomains: ['nimbuslabs.io', 'vertexai.com', 'flowstack.dev', 'datapulse.io'],
      blockedCompanies: ['BadCorp'],
      requireHumanApproval: true,
    },
  });

  await prisma.autoApplyConsent.create({
    data: {
      userId: user.id,
      mode: 'ASSIST',
      consentedAt: new Date(),
      ipAddress: '127.0.0.1',
    },
  });

  for (const j of JOBS) {
    const { status, ...jobData } = j;
    const job = await prisma.job.create({ data: { userId: user.id, ...jobData } });
    const appliedAt = ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED'].includes(status)
      ? new Date(Date.now() - Math.random() * 14 * 86400000)
      : null;

    await prisma.jobApplication.create({
      data: {
        userId: user.id,
        jobId: job.id,
        status,
        appliedAt,
        matchScore: 0.45 + Math.random() * 0.45,
      },
    });
  }

  const apps = await prisma.jobApplication.findMany({
    where: { userId: user.id },
    include: { job: true },
  });

  const applied = apps.find((a) => a.status === 'APPLIED');
  if (applied) {
    await prisma.coverLetter.create({
      data: {
        applicationId: applied.id,
        title: `Cover letter — ${applied.job.company}`,
        body: 'Dear hiring team,\n\nI am excited to apply...\n\nBest,\nAlex Morgan',
        version: 1,
      },
    });
    await prisma.followUpReminder.create({
      data: {
        applicationId: applied.id,
        dueAt: new Date(Date.now() + 2 * 86400000),
        message: 'Follow up on application status',
        priorityScore: 50,
      },
    });
  }

  const interview = apps.find((a) => a.status === 'INTERVIEW');
  if (interview) {
    await prisma.interviewPrep.create({
      data: {
        applicationId: interview.id,
        scheduledAt: new Date(Date.now() + 5 * 86400000),
        questions: [
          'Walk through a complex React performance fix.',
          'How do you design REST APIs for scale?',
          'Tell us about mentoring junior engineers.',
        ],
        notes: 'Review system design basics and company blog posts.',
      },
    });
  }

  const wishlist = apps.find((a) => a.status === 'WISHLIST');
  if (wishlist) {
    await prisma.autoApplyAudit.create({
      data: {
        userId: user.id,
        applicationId: wishlist.id,
        action: 'QUEUED',
        status: 'PENDING',
        reason: 'Assist mode: queue for review (approval pending)',
        metadata: { matchScore: wishlist.matchScore, mode: 'ASSIST' },
      },
    });
  }

  console.log(`Seeded user ${DEMO_USER.email}, ${JOBS.length} jobs, resume, rules, consent.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

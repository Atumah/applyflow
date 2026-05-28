# ApplyFlow

Job application copilot for active job seekers. Modern dashboard UI with coral/violet accents and a card-based Kanban pipeline — distinct from HireDesk’s dark sidebar and ResolveDesk’s cream three-column inbox.

## What it does

- **Job tracker** — wishlist, applied, interview, offer, rejected (drag-and-drop pipeline)
- **Resume manager** — primary profile with skills; cosine similarity match scoring vs job descriptions
- **Cover letters** — draft generation from resume + job match terms
- **Follow-up reminders** — priority-sorted queue
- **Interview prep** — questions and notes per application
- **Auto-apply agent** — assist/auto modes with consent, rate limits, domain rules, human approval, audit trail

## Stack

- Frontend: React 19, Vite, Tailwind CSS 4
- Backend: Node.js, Express, Prisma, Redis (dashboard cache)
- Database: PostgreSQL (Docker)

## Ports

| Service    | Port  |
|-----------|-------|
| Web app   | 5176  |
| API       | 4005  |
| PostgreSQL| 5436  |
| Redis     | 6383  |

## Setup

**1. Databases**

```bash
cd ai-jobseeker-copilot
docker compose up -d
```

**2. API**

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

API: http://localhost:4005

**3. Web app**

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5176

## Demo login

Password: `Password123!`

| Email | Name |
|-------|------|
| alex@applyflow.demo | Alex Morgan |

Reload sample data: `cd backend && npm run db:seed`

Sample: 6 jobs across pipeline stages, primary resume, apply rules, assist-mode consent, pending audit.

## Algorithms

| Module | Purpose |
|--------|---------|
| `resumeMatch.js` | Cosine similarity resume ↔ job description |
| `applyRules.js` | Constraint satisfaction for auto-apply rules |
| `followUpPriority.js` | Priority sort for follow-up reminders |

Run tests: `cd backend && npm test`

## Auto-apply safeguards

- Explicit consent (`OFF` / `ASSIST` / `AUTO`)
- Daily apply cap and minimum match score
- Domain allowlist and blocked companies
- Human approval required in assist mode
- Full audit log (queued, approved, rejected, submitted, blocked)

## UI identity

ApplyFlow uses a **dark slate canvas**, **coral + violet gradients**, a **compact left nav**, and a **horizontal card pipeline** — not HireDesk’s indigo sidebar kanban or ResolveDesk’s warm cream inbox.

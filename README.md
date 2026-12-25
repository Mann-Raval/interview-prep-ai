# Interview Prep AI

Upload your resume and a job description. Get a match score, technical and behavioral questions with
guidance, your skill gaps, a day-by-day study plan, and a resume tailored to that job.

Built with React, Node.js/Express, MongoDB, Redis (BullMQ) and Google Gemini.

## How it works

```mermaid
flowchart LR
  B[Browser<br/>React] -->|/api| N[nginx]
  N --> A[API<br/>Express]
  A -->|users, reports| M[(MongoDB)]
  A -->|enqueue job| R[(Redis<br/>BullMQ)]
  A -.->|rate-limit counters| R
  R --> W[Worker]
  W -->|read / write report| M
  W -->|structured JSON| G[Gemini]
  A -->|resume HTML| P[Headless Chrome<br/>sandboxed]
```

1. `POST /api/interview` checks the input, extracts the PDF text, and saves the report as `queued`. It answers
   `202` straight away.
2. A worker picks the job up, calls Gemini (with retries), and saves the result as `completed` or `failed`.
3. The browser polls `GET /api/interview/report/:id` and shows progress until the report is ready.

## Engineering decisions

| Problem | What I did |
|---|---|
| A report takes 20-60 s to generate; holding an HTTP request open that long is fragile | Background jobs with **BullMQ + Redis**. The API returns immediately; jobs survive restarts and can be spread over several workers (`--scale worker=3`) |
| The AI API is sometimes busy or returns malformed output | **Retry with exponential backoff and jitter**, only for errors that can succeed later (429, 5xx, timeouts, invalid JSON). Permanent errors fail at once with a user-friendly reason |
| AI calls cost money / quota | **Rate limits** (per user and per IP, counted in Redis so every server shares them), a **rolling 24 h report quota** per user, and a **global cap on AI calls per minute** in the worker |
| Same inputs submitted twice | **Content hash** of resume + job + self description: the existing report is returned instead of another AI call (per user, so no data is shared between accounts) |
| Resumes and job posts are untrusted text that can contain instructions | Inputs go in tagged data blocks, the model is told to treat them as data, and users cannot close the tags early (**prompt-injection hygiene**) |
| The AI writes HTML that is rendered by a browser | JavaScript off and **all network requests blocked** while rendering, so generated HTML cannot reach internal services. One shared browser, at most 2 pages at a time |
| Generated resume must not invent facts | The prompt allows only facts from the uploaded resume and self description |
| Config mistakes show up late | **Environment is validated at startup** with a readable list of problems |
| Access control | Every report query includes the owner; other users get `404`. Resume text and hashes are never sent to the browser. Login cookie is `HttpOnly`, `SameSite=Lax`, `Secure` in production. Same error for unknown email and wrong password |
| Operations | Structured logs with a request id (`pino`), `/health` (database, Redis, queue), graceful shutdown, Docker Compose, CI |

## Run it

**With Docker** (MongoDB, Redis, API, worker, frontend):

```bash
cp .env.example .env        # set JWT_SECRET and GOOGLE_GENAI_API_KEY
docker compose up --build   # open http://localhost:8080
```

**Without Docker:**

```bash
cd Backend  && cp .env.example .env && npm install && npm run dev      # needs MongoDB
cd frontend && npm install && npm run dev                              # http://localhost:5173
```

Redis is optional in development: without `REDIS_URL` the app uses an in-process queue and in-memory limits.
Set `REDIS_URL` to try the real queue.

## Tests

```bash
cd Backend
npm test                                                    # unit + API tests, no database needed
TEST_REDIS_URL=redis://127.0.0.1:6379/15 npm test           # also runs the real-Redis queue tests
```

- **Unit:** hashing, retry/backoff, AI error classification, validation, PDF reading, environment checks, the report processor.
- **API:** full flows with an in-memory database and a mocked AI: queueing, dedupe, quotas, burst limits, failures and retry, ownership checks, auth, security headers, CORS.
- **Integration (real Redis):** jobs run by BullMQ, retries inside a job, two workers sharing one queue with every job run exactly once, rate-limit counters shared between two app instances.

CI (GitHub Actions) runs all of it with a Redis service, and builds the frontend.

## API

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/register`, `/login`, `/logout` | Accounts (rate limited) |
| GET | `/api/auth/get-me` | Current user |
| POST | `/api/interview` | Queue a report (`resume` PDF, `jobDescription`, `selfDescription`, optional `force=true`) |
| GET | `/api/interview` | My reports |
| GET | `/api/interview/report/:id` | One report, including `status` |
| POST | `/api/interview/report/:id/retry` | Queue a failed report again |
| DELETE | `/api/interview/report/:id` | Delete a report |
| GET | `/api/interview/resume/pdf/:id` | Tailored resume as PDF |
| GET | `/health` | Database, Redis and queue status |

## Configuration

See [`Backend/.env.example`](Backend/.env.example) for every setting and its default.

## Known limits and next steps

- Scanned (image-only) PDFs are rejected; there is no OCR.
- Resume PDFs are generated on request and not cached yet.
- Planned: mock interview mode with scored answers, an evaluation script that measures latency, cost and
  score stability across a set of sample resumes, and roadmap progress tracking.

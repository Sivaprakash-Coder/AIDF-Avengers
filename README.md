# Frontier AI Radar — Angular Frontend

Full Angular 17 standalone component architecture for the **Daily Multi-Agent Intelligence System**.

---

## Project Structure

```
src/
├── app/
│   ├── core/
│   │   ├── models/               # TypeScript interfaces for all entities
│   │   │   ├── finding.model.ts  # Finding, ImpactScore, Evidence
│   │   │   ├── source.model.ts   # Source, CreateSourceDto, AgentId
│   │   │   ├── run.model.ts      # Run, AgentRun, RunLog
│   │   │   ├── digest.model.ts   # Digest, DigestRecipient
│   │   │   └── dashboard.model.ts
│   │   ├── services/
│   │   │   ├── api.service.ts        # Base HTTP wrapper
│   │   │   ├── findings.service.ts   # Signal-based findings state
│   │   │   ├── sources.service.ts    # CRUD for sources
│   │   │   ├── runs.service.ts       # Run trigger + polling
│   │   │   ├── digests.service.ts    # PDF + resend
│   │   │   ├── dashboard.service.ts  # Stats aggregation
│   │   │   └── toast.service.ts      # Global notifications
│   │   └── interceptors/
│   │       └── auth.interceptor.ts   # Bearer token attachment
│   │
│   ├── shared/
│   │   ├── components/
│   │   │   ├── finding-card/         # Reusable finding list item
│   │   │   ├── score-ring/           # Circular impact score display
│   │   │   ├── status-badge/         # Category + status tags
│   │   │   ├── stat-card/            # KPI stat tile
│   │   │   ├── sparkline/            # 7-day bar chart
│   │   │   ├── agent-status-card/    # Per-agent progress card
│   │   │   └── toast-container/      # Global toast notifications
│   │   └── pipes/
│   │       └── relative-time.pipe.ts # "3h ago" formatting
│   │
│   ├── layout/
│   │   ├── shell/     # Root layout wrapper
│   │   ├── sidebar/   # Navigation with RouterLinkActive
│   │   └── topbar/    # Search + Run Now + PDF download
│   │
│   ├── features/
│   │   ├── dashboard/             # Stats + agents + top findings + timeline
│   │   ├── findings/
│   │   │   ├── findings.component.ts
│   │   │   └── finding-detail/    # Full finding detail view
│   │   ├── digests/               # Archive table + download/resend
│   │   ├── sources/               # CRUD table + add modal (Reactive Forms)
│   │   └── runs/
│   │       ├── runs.component.ts
│   │       └── run-detail/        # Per-run agent logs
│   │
│   ├── app.routes.ts  # Lazy-loaded routes
│   ├── app.config.ts  # provideRouter + HttpClient + Animations
│   └── app.component.ts
│
├── environments/
│   ├── environment.ts             # apiUrl → localhost:8000
│   └── environment.production.ts  # apiUrl → /api/v1
├── styles.scss   # Global CSS variables + scan-line effect
└── index.html
```

---

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:4200)
npm start

# Production build
npm run build:prod
```

---

## Key Architecture Decisions

### Angular Signals (Angular 17)
All services use `signal()` and `computed()` for reactive state — no NgRx needed for this scale.

```typescript
// findings.service.ts
readonly findings = signal<Finding[]>([]);
readonly filteredFindings = computed(() =>
  this.findings().filter(f => matchesFilter(f, this.filter()))
);
```

### Standalone Components
Every component uses `standalone: true` — no NgModules.

### Lazy Routing
All feature pages are lazy-loaded via `loadComponent`:
```typescript
{ path: 'dashboard', loadComponent: () => import('./features/dashboard/...') }
```

### Mock → Real API Swap
Each service has inline mock data and a commented-out real API call:
```typescript
// Mock (current):
setTimeout(() => { this.findings.set(MOCK_FINDINGS); }, 300);

// Production (uncomment):
// this.api.get<Finding[]>('/findings').subscribe(f => this.findings.set(f));
```
Change `environment.ts → apiUrl` to your FastAPI/backend URL.

---

## Backend API Contract

The frontend expects these endpoints from your Python backend:

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/dashboard` | DashboardData |
| GET | `/api/v1/findings?category=&search=&runId=` | PaginatedResponse<Finding> |
| GET | `/api/v1/findings/:id` | Finding |
| GET | `/api/v1/sources` | Source[] |
| POST | `/api/v1/sources` | CreateSourceDto → Source |
| PATCH | `/api/v1/sources/:id` | Partial<Source> |
| DELETE | `/api/v1/sources/:id` | void |
| GET | `/api/v1/runs` | Run[] |
| GET | `/api/v1/runs/:id` | Run |
| POST | `/api/v1/runs/trigger` | Run |
| GET | `/api/v1/digests` | Digest[] |
| GET | `/api/v1/digests/:id` | Digest |
| POST | `/api/v1/digests/:id/resend` | { success: boolean } |
| GET | `/api/v1/digests/:id/pdf` | PDF file stream |

---

## Adding a New Agent

1. Add the new `AgentId` to `source.model.ts`
2. Add its sources to `SourcesService` mock + `agentOptions` in `SourcesComponent`
3. Service will automatically include it in run pipelines

---

## Tech Stack

| Concern | Choice |
|---------|--------|
| Framework | Angular 17 (standalone) |
| State | Angular Signals |
| Forms | Reactive Forms |
| Routing | `provideRouter` + lazy loading |
| HTTP | `HttpClient` + functional interceptors |
| Styling | Component-scoped SCSS + global CSS vars |
| Fonts | Space Mono (mono) + DM Sans (body) |

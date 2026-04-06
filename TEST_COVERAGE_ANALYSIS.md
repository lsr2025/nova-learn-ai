# Test Coverage Analysis — Nova Learn AI

## Current State

**The codebase has zero test coverage.** There are no test files, no testing framework configured, no test scripts in `package.json`, and no testing dependencies installed. This represents a significant risk for a production application with 130+ source files.

---

## Recommended Test Priorities

### Priority 1 — Backend Functions (Critical Business Logic)

The 7 serverless functions in `functions/` are the highest-risk untested code:

| Function | Risk | What to Test |
|---|---|---|
| `calculateMastery.ts` | **High** | Weighted scoring (60% assessment, 30% practice, 10% completion), risk flag severity thresholds (<30 = high, <50 = medium), upsert logic (create vs. update) |
| `checkSubscription.ts` | **High** | Expiry date comparison, trial fallback for no-subscription users, tenant vs. individual subscription paths, feature gating |
| `buildLearningPack.ts` | **High** | Manifest construction, SHA-256 checksum integrity, role-based authorization (admin/educator only), size estimation by resource type |
| `getClassAnalytics.ts` | **Medium** | Average mastery calculation, 3-month date windowing, heatmap grid construction, at-risk learner deduplication |
| `getAITutorContext.ts` | **Medium** | Context assembly for AI tutor |
| `seedCurriculum.ts` | **Low** | Idempotent curriculum seeding |
| `syncDevice.ts` | **Low** | Device sync data handling |

**Testing approach**: Mock the `base44` client (entities, auth) and test request→response for each code path. These are pure functions with no DOM dependencies, making them the easiest high-value targets.

### Priority 2 — Assessment Scoring Logic

**File**: `src/components/assessments/AssessmentTaker.jsx` (lines 26–48)

The `handleSubmit` function contains scoring logic that should be extracted and unit tested:
- Correct answer matching against `q.correct_answer`
- Percentage calculation: `Math.round((score / questions.length) * 100)`
- Edge cases: zero questions, all wrong, all correct, unanswered questions (the `?? -1` fallback)
- Result object shape for persistence

**Recommendation**: Extract scoring into a pure `calculateAssessmentScore(questions, answers)` utility function and test it independently.

### Priority 3 — Authentication Flow

**File**: `src/lib/AuthContext.jsx`

The `checkAppState` function has complex branching that should be integration tested:
- Happy path: token present → user authenticated → app renders
- No token: loading completes → unauthenticated state
- 403 with `reason: 'auth_required'` → redirect to login
- 403 with `reason: 'user_not_registered'` → error screen
- Network/unexpected errors → error state
- Loading state transitions (both `isLoadingAuth` and `isLoadingPublicSettings`)

### Priority 4 — Shared Components with Logic

| Component | What to Test |
|---|---|
| `RiskAlertsPanel.jsx` | Severity color mapping (high/medium/low/default), empty state, resolve callback fires with correct ID |
| `StudentProgressTable.jsx` | Data display, sorting, progress calculations |
| `AssessmentAnalytics.jsx` | Chart data transformation logic |
| `ClassAnalyticsCard.jsx` | Metric display, formatting |
| `CurriculumSelector.jsx` | Filtering by framework, selection callback |
| `ProgressRing.jsx` | SVG rendering for various percentage values (0%, 50%, 100%) |

### Priority 5 — Utility Functions

| File | What to Test |
|---|---|
| `src/utils/index.ts` | `createPageUrl`: space-to-hyphen conversion, edge cases (empty string, special chars) |
| `src/lib/utils.js` | `cn()`: class merging with Tailwind conflict resolution |

### Priority 6 — Page Smoke Tests

Each of the 8 pages should have a basic smoke test confirming it renders without crashing:
- `Home.jsx`, `AITutor.jsx`, `Assessments.jsx`, `Subjects.jsx`
- `Progress.jsx`, `EducatorDashboard.jsx`, `ParentDashboard.jsx`, `AdminDashboard.jsx`

**Approach**: Render with mocked auth context and data providers, assert no errors thrown.

---

## Recommended Testing Stack

| Tool | Purpose |
|---|---|
| [Vitest](https://vitest.dev/) | Test runner — native Vite integration, Jest-compatible API, fast HMR |
| `@testing-library/react` | Component rendering and interaction |
| `@testing-library/jest-dom` | DOM assertion matchers |
| `jsdom` | Browser environment for Vitest |

### Setup Steps

1. Install dependencies:
   ```bash
   npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
   ```

2. Add Vitest config to `vite.config.js`:
   ```js
   export default defineConfig({
     test: {
       environment: 'jsdom',
       globals: true,
       setupFiles: './src/test/setup.js',
     },
   });
   ```

3. Add test script to `package.json`:
   ```json
   "test": "vitest",
   "test:coverage": "vitest --coverage"
   ```

4. Create test setup file at `src/test/setup.js`:
   ```js
   import '@testing-library/jest-dom';
   ```

---

## Estimated Impact

| Priority | Files | Effort | Risk Reduction |
|---|---|---|---|
| P1 — Backend Functions | 7 | Medium | **Very High** — protects scoring, subscriptions, data integrity |
| P2 — Assessment Scoring | 1 | Low | **High** — protects student grade accuracy |
| P3 — Auth Flow | 1 | Medium | **High** — protects access control |
| P4 — Shared Components | 6 | Medium | **Medium** — catches UI regressions |
| P5 — Utilities | 2 | Low | **Low** — but very cheap to add |
| P6 — Page Smoke Tests | 8 | Low | **Medium** — catches import/render crashes |

Starting with P1 and P2 would cover the most critical business logic with the best effort-to-value ratio.

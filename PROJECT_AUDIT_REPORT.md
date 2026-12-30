# Pagecraft Project Audit Report — Historical (2026-11-08)

> **Historical audit only — not the current project status.** This report preserves findings from the 2026-11-08 review of the starter implementation on `main` at `ede2d29`. It predates the current `integration/core-application` work and must not be used as the current SRS compliance or readiness assessment. See `PROJECT_FINAL_AUDIT.md` for the latest reported audit results.

**Audit date:** 2026-11-08
**Repository:** `C:\PageCraft\pagecraft`
**Checked-out branch:** `main` at `ede2d29`
**Scope:** Read-only repository and code review against the Pagecraft SRS v1.2 and team architecture contract. No application files were changed.

## 1. Project overview

Pagecraft is intended to be a MERN portfolio builder with JWT authentication and a schema-driven editor. The checked-out `main` is still the MERN starter and health-check application. Authentication work exists on the local `origin/feature/authentication` tracking ref, but it has not been integrated into `main`. There is no portfolio schema, editor, block renderer, persistence API, publishing flow, or PDF export in either inspected branch.

The team contract freezes the two-collection design (`users` and `portfolios`), `Portfolio.userId` ownership, the `{ id, type, data }` block shape, the six initial block types, and the React/Vite + Express/Mongoose + JWT stack. The roadmap below keeps those interfaces intact.

## 2. Existing architecture and repository structure

The repository uses a root orchestration `package.json`, an Express backend under `backend/`, and a React/Vite frontend under `Frontend/` (capital F). The backend currently contains `config/db.js`, a health controller/route, shared error middleware, `app.js`, and `server.js`. The frontend contains the starter app, health check component, and shared `services/api.js`. The auth tracking branch adds `models/User.js`, auth routes/controller/service/middleware/JWT utility, auth context, login/register pages, a route guard, and a placeholder dashboard.

This is a small subset of the contract's target organization. Missing planned modules include portfolio models/routes/controllers/services, editor and block components, preview components, portfolio context/API service, and public portfolio routes/pages. Per the contract, folders should be introduced when features are implemented rather than pre-created wholesale.

## 3. Repository and branch comparison

| Ref | Tip | Relationship to `main` | Evidence |
|---|---|---|---|
| `main` | `ede2d29` (`origin/main`) | Checked out; clean; synchronized with its local tracking ref | `git status --short --branch` reported `## main...origin/main` |
| `origin/feature/authentication` | `71905a1` | 10 commits ahead and 1 commit behind `main` from common base `a546c2a`; diverged | `git rev-list --left-right --count main...origin/feature/authentication` returned `1 10` |

The prompt mentioned `feature/authenctication` as a known misspelling; the actual discovered branch is correctly spelled `feature/authentication`. The authentication branch includes commits for dependencies, User model, auth service/JWT, registration, login, middleware, `/me`, setup documentation, auth UI/routes, and landing page/password validation. `main` has one post-base README setup revision. Both branches descend from `a546c2a` (`chore: initialize Pagecraft MERN project`).

Commit evidence attributes the initialization and most backend auth implementation to Anvi3011, the September auth UI/integration and later landing/password validation commits to Krina Patel, and a README setup commit to Anvi3011. This describes commit metadata only; it does not measure effort or establish the full contribution of any team member. The auth branch's final commit adds an unexplained tracked file named `query` whose entire content is `MongoDB`; review and remove it through the branch's normal PR process if confirmed accidental.

No merge was attempted and no conflicts were generated. The diff spans shared files including README, env examples, frontend app/styles/API service, backend error/routes, and package manifests, so integration review is needed. `git diff --check main...origin/feature/authentication` reports trailing whitespace in `LandingPage.jsx` and blank lines at EOF in a few files.

`git remote -v` identifies `origin` as `https://github.com/Anvi3011/pagecraft.git`. A read-only `git ls-remote --heads origin` failed because outbound GitHub access is unavailable. Therefore synchronization with GitHub and the current remote branch tips cannot be established; findings apply to the local refs only. No local uncommitted changes were present at audit time.

**Recommended integration base:** keep `main` as the protected integration base per the contract. Review `feature/authentication` in a PR, fix its findings, and merge only after a dependency-backed build and auth API verification. Start the next feature branches from the updated `main` after that integration; do not build feature work on the stale shared base or merge automatically.

## 4. Feature completion assessment

| Requirement | Owner | Status | Evidence | Problems | Next Action |
|---|---|---|---|---|---|
| FR-01 Authentication | You / Lead | IMPLEMENTED BUT NOT VERIFIED | Auth branch: `backend/src/models/User.js`, `services/auth.service.js`, `controllers/auth.controller.js`, `middleware/auth.middleware.js`, `utils/jwt.js`, `routes/auth.routes.js`; frontend auth context/pages/API | Absent from checked-out `main`; no auth tests or runnable dependencies; login/register/API behavior not exercised | Review auth PR, add API tests, install dependencies in a provisioned environment, verify MongoDB-backed register/login/`/me`, then integrate |
| FR-02 Block library and add-to-canvas | Person 3 | NOT IMPLEMENTED | No editor/block library components or portfolio state in either branch | No six block types or add flow | Implement after schema and static renderer contract lands; branch `feature/block-editor` |
| FR-03 Drag-and-drop reorder | Person 3 | NOT IMPLEMENTED | No drag-and-drop dependency or editor code | No `blocks[]` ordering state or persistence | Add reorder interaction that changes canonical `blocks[]`; test order and keyboard/accessibility behavior |
| FR-04 Inline editing | Person 4 | NOT IMPLEMENTED | No editor or editable block components | No updates to `block.data` | Add block-specific editing through shared portfolio state after renderer integration |
| FR-05 Live preview | Person 4 | NOT IMPLEMENTED | No preview or shared editor state | No state synchronization to verify | Render preview from the same portfolio object used by editor; verify edits update immediately |
| FR-06 Portfolio schema and dynamic renderer | Person 2 | NOT IMPLEMENTED | No `Portfolio` model, portfolio API, block components, or component map | Core data contract and ordered schema are absent | Define `Portfolio` model and fixed-schema renderer without changing agreed fields/block shape; branch `feature/page-schema` |
| FR-07 Theme customization | Later / Person 4 | NOT IMPLEMENTED | No theme model/UI | Must keep theme separate from blocks/content | Implement after stable editor; prove content is preserved on theme changes |
| FR-08 Public publishing | Later | NOT IMPLEMENTED | No publish or public API/routes | No slug uniqueness/status/ownership/published access | Add authenticated publish endpoint and public read endpoint after persistence; define safe public fields |
| FR-09 PDF export | Later | NOT IMPLEMENTED | No export implementation or dependency | No output/layout verification | Export rendered portfolio after editor stability; verify downloaded content/layout |
| FR-10 Dashboard and duplication | Later | PARTIALLY IMPLEMENTED | Auth branch `Frontend/src/pages/Dashboard.jsx` is a placeholder | No portfolio list/create/duplicate API or UI; dashboard is not on `main` | Build portfolio list and duplicate flow after CRUD; use owner-scoped APIs |
| FR-11 Image uploads | Later | NOT IMPLEMENTED | No upload middleware/routes/UI | Storage strategy not implemented | Add after editor/persistence and choose Multer/Cloudinary within SRS options |
| FR-12 Visit analytics | Later | NOT IMPLEMENTED | No public view counter or analytics model | No visit-count behavior | Add basic published portfolio counting after publishing |

Status meanings follow the request. “Implemented but not verified” is deliberately not a completion claim.

## 5. Authentication and integration review

The auth branch's backend structure follows the contract well: the User model uses Mongoose timestamps, normalizes email, marks `passwordHash` as `select: false`, and the service hashes with bcryptjs. Safe response formatting returns only `id`, `name`, `email`, and `role`. JWT claims contain `id` and `role`; `protect` sets `req.user = { id, role }`; `/api/auth/me` is protected. Auth API paths and JSON response shape match the README/contract. The frontend API helper adds a Bearer token for protected requests and the UI has register/login forms and a guarded dashboard.

These are static code findings, not runtime proof. The complete workflow cannot run from this checkout: auth is not on `main`, dependencies are not installed, there is no portfolio/editor implementation, and no usable MongoDB credentials/service are available. Consequently, no end-to-end integration step (create portfolio, add/reorder/edit blocks, preview, save, reload) has been demonstrated.

Observed integration gaps:

- The auth dashboard is a welcome/logout placeholder; it does not create or load portfolios.
- The root frontend folder is named `Frontend`, while the contract examples and root README use lowercase `frontend`; current package scripts use the actual capitalization, but scripts/docs should remain Windows-compatible and consistent.
- The root `package.json` dev scripts use `--prefix frontend`, and README setup commands use `cd frontend`, while the tracked directory is `Frontend`. This works on case-insensitive Windows filesystems but fails on case-sensitive filesystems; normalize the path references in a focused setup fix.
- `Frontend/src/services/api.js` is shared for health and auth in the auth branch, consistent with the shared API-layer rule; portfolio services remain absent.
- No API/schema contract for portfolios has been implemented; do not add a competing editor-only block structure.
- The root `main` frontend still displays a static infrastructure diagnostic and has no router/auth context.

## 6. Database and API review

On `main`, MongoDB is initialized through `mongoose.connect` in `backend/src/config/db.js`; the server starts even if the database is absent or unavailable, and the health endpoint reports the Mongoose state. No User or Portfolio model exists on `main`. The auth branch adds the agreed User model, but no Portfolio model exists on either branch. The `.env.example` templates use placeholders; no real secret was found in tracked files. `.gitignore` ignores `.env`, `backend/.env`, and `Frontend/.env` through the `.env` pattern.

`main` exposes only `GET /api/health`. The auth branch adds `POST /api/auth/register`, `POST /api/auth/login`, and protected `GET /api/auth/me`. No portfolio CRUD, duplication, publishing, or public retrieval APIs exist. The auth branch's error handler uses `err.statusCode`, so service validation/auth errors can preserve their intended status code; the checked-out starter handler does not yet need this for any implemented auth route.

## 7. Security and quality findings

| Finding | Severity | Evidence / impact | Recommended action |
|---|---|---|---|
| CORS accepts every origin | High before deployment | `backend/src/app.js` callback returns `callback(null, true)` even when the origin is not in `allowedOrigins`; the comment says permissive development behavior, but no environment guard is applied | Restrict to configured origins before exposing authenticated APIs; test allowed and rejected origins |
| JWT stored in `localStorage` | Moderate | Auth branch `Frontend/src/context/AuthContext.jsx`; any script injection can read the bearer token | Consider a secure HttpOnly cookie design only through an explicit shared-contract/API impact review; meanwhile prevent XSS and avoid unsafe HTML rendering |
| No automated tests or test scripts | High for integration confidence | Root/backend/frontend manifests define no test script; no test files are tracked | Add focused auth, schema, CRUD ownership, renderer, and end-to-end tests as features land |
| No request throttling or account-abuse controls | Moderate | Auth endpoints accept repeated login/registration requests; no rate limiter is configured | Add rate limiting and operational logging before public deployment |
| Development stack traces | Low in development; verify deployment config | Error handler includes stack only when `NODE_ENV === 'development'`; deployment must set production mode | Confirm production env and response behavior in deployment checklist |
| Error exposure on health-independent server startup | Low/operational | DB failure is logged while server remains up; health responds 200 with DB status | Health monitoring should treat a disconnected database as degraded, not full service readiness |

Positive observations: no plaintext password path is visible in the auth service; the hash is excluded by default and never included in safe user objects; JWT/database settings are environment-driven; frontend protected routing is not the backend security boundary; ownership identity is prepared as `req.user.id`. Portfolio ownership cannot yet be verified because portfolio APIs/models do not exist.

### Frontend dependency audit addendum (2026-11-09)

The previous `npm audit --prefix Frontend` reported two high-severity package findings in development tooling. `source-map-js@1.2.1` is transitive through `vite@6.4.3` → `postcss@8.5.26` and is affected below `1.2.2`; the patched release is `1.2.2`. Direct dev dependency `vite@6.4.3` is affected through `6.4.3`; GitHub's reviewed advisories identify `6.4.4` as the first patched 6.x release. The existing `^6.1.0` Vite range admits that patch without a major-version change. A fresh audit request failed to reach the npm audit endpoint on 2026-11-09. Both vulnerable packages are development tooling, not production dependencies. No security-related manifest or lockfile update was applied; a reviewed dependency change should update Vite and resolve source-map-js to `1.2.2`, then rerun `npm audit` and the build. See the [source-map-js advisory](https://github.com/advisories/GHSA-68fv-2mgg-jv7q), [Vite/launch-editor high advisory](https://github.com/advisories/GHSA-587h-7wmj-h5pm), and [Vite releases](https://github.com/vitejs/vite/releases).

## 8. Test and verification results

| Check | Result | Evidence |
|---|---|---|
| Existing test suite | BLOCKED / missing | `npm test` fails: root `package.json` has no `test` script; no test files found |
| Frontend production build (initial audit) | BLOCKED | At the initial audit, `vite` was not installed; on 2026-11-09, dependencies were restored from the committed lockfile and the Phase 1 frontend build passed |
| Backend startup | BLOCKED | `npm start --prefix backend` fails with `ERR_MODULE_NOT_FOUND: dotenv`; dependencies are not installed |
| MongoDB connectivity | NOT RUN | No installed backend dependencies or configured local `.env`/available DB credentials |
| Auth API tests | NOT RUN | Auth exists only on remote-tracking ref; no dependencies/database/test suite |
| Portfolio CRUD/protected ownership | NOT IMPLEMENTED | No portfolio endpoints or model |
| Dynamic rendering/editor/drag-and-drop/preview/save-reload | PHASE 2 IN PROGRESS | Six block renderer components added; drag-and-drop, inline editing, and persistence remain future work |
| Git remote freshness | BLOCKED | `git ls-remote --heads origin` failed because the environment cannot connect to `github.com:443` |

Phase 1 follow-up: the editor shell is committed on `feature/editor-shell` as `4de081e`, based on `main` at `ede2d29`. The final build passed, and the user manually verified the visual layout and visible controls. No authentication or backend files were changed in Phase 1. Phase 2 dynamic rendering is in progress; the frontend production build passes, while the Vitest dependencies and lockfile sync are blocked by npm registry access.
| Branch diff whitespace check | Findings | `git diff --check` reports trailing whitespace in `LandingPage.jsx` and blank EOF lines in `routes/index.js` and `auth.service.js` |

No test was reported as passing. Network restrictions and missing dependencies prevented installation or remote verification; no application code was modified during these checks.

## 9. Recommended development roadmap

Preserve the SRS order and the contract's frozen interfaces. Use the following team branches and deliverables:

| Phase / task | Objective and required changes | Frontend files | Backend files / API | Data changes / dependencies | Tests and owner | Branch |
|---|---|---|---|---|---|---|
| 1A Auth integration (first) | Review and integrate existing auth; correct CORS policy; add tests; verify register/login/me | `Frontend/src/App.jsx`, `context/AuthContext.jsx`, `pages/*`, `services/api.js` | `models/User.js`, auth routes/controller/service/middleware/JWT; `/api/auth/register`, `/login`, `/me` | User schema already matches contract; bcryptjs, jsonwebtoken; MongoDB | Unit/API tests for validation, hash, JWT, status codes and protected `/me`; lead | `feature/authentication` PR into `main` |
| 1B Schema + static renderer | Establish Portfolio schema and render fixed schema by `block.type` | `components/blocks/*`, preview renderer, initial `pages/Editor.jsx` or equivalent | `models/Portfolio.js`; initial portfolio read/create API only if needed for fixed data | Exact fields: `userId,title,slug,blocks,theme,status,isPublished,publishedAt,timestamps`; blocks `{id,type,data}`; Mongoose | Schema serialization/order and component-map tests; Person 2 | `feature/page-schema` |
| 2 Block library + reorder | Add the six types, add to canvas, reorder canonical array | `components/editor/*`, `components/blocks/*`, portfolio context/hooks | No new API required for local editor stage | React DnD or React Beautiful DnD per SRS; keep `blocks[]` single source | Add/remove/reorder tests including order; Person 3 | `feature/block-editor` |
| 3 Inline editing + preview | Edit block-specific fields and preview the same state | block editors, `components/preview/*`, shared portfolio state | No new API required until save | Update `block.data`; theme remains separate | State and renderer tests proving immediate preview change; Person 4 | `feature/inline-editing` |
| 4 Persistence + integration | Save/reload same content and order; scope every resource to authenticated owner | `services/portfolioApi.js`, dashboard/editor loading and save states | `Portfolio` CRUD: `POST/GET /api/portfolios`, `GET/PUT/DELETE /api/portfolios/:id`; protect and owner filter from `req.user.id` | Two collections only; index `userId`, slug uniqueness decision; shared API layer | API tests for ownership, CRUD and round-trip; browser/e2e full flow; lead + Persons 2–4 | `feature/portfolio-persistence` |
| 5A Themes | Change font/colors/layout without mutating content | theme controls and preview styling | Portfolio update fields via existing owned update API | Keep `theme` distinct from `blocks` | Verify content/order survive theme changes; later / Person 4 | `feature/themes` |
| 5B Publishing | Publish owned portfolio and public read by slug | publish controls, `pages/PublicPortfolio.jsx` | `POST /api/portfolios/:id/publish`, `GET /api/public/:slug` | slug/status/isPublished/publishedAt | Owner cannot publish another portfolio; unpublished slug inaccessible; later | `feature/publishing` |
| 5C PDF export | Export the stable rendered portfolio | preview/export action | No API required initially | html2pdf.js or Puppeteer per SRS | Download and visual-content checks; later | `feature/pdf-export` |
| 5D Dashboard/duplicate | Manage multiple portfolio documents | replace dashboard placeholder, portfolio list/cards | `GET /api/portfolios`, `POST /api/portfolios/:id/duplicate` | separate Portfolio document, owner-scoped | List and duplicate ownership/content tests; later | `feature/dashboard` |
| 5E Images | Upload portfolio images | upload controls and block data integration | Multer or Cloudinary upload endpoint | store reference/URL in block data; do not embed binary data in User | file type/size/access tests; later | `feature/image-upload` |
| 5F Analytics | Count visits to published pages | optional view count display | increment only through public published route | Could add counter to Portfolio unless scale warrants new collection | count only public visits; later | `feature/analytics` |

Independent development is feasible after Phase 1B's shared block contract is reviewed: Person 3 can build add/reorder against fixtures while Person 4 builds block editors/preview against the same `{ id, type, data }` fixture. Keep writes isolated to their feature branch files and integrate through the agreed portfolio context. Persistence should wait until both update paths modify one canonical portfolio state. Publishing, PDF, image uploads, and analytics should branch from stable persistence APIs rather than parallel schema work.

## 10. Prioritized next steps

1. Restore/install dependencies in a network-enabled development environment, then run the frontend build and backend startup checks.
2. Review `feature/authentication` against the contract and resolve CORS plus the unexplained `query` file; add automated auth tests and verify API behavior against MongoDB.
3. Integrate authentication through a reviewed PR into `main`; verify route protection and safe user responses.
4. Assign Person 2 to the exact Portfolio schema and static renderer before editor interactions begin.
5. Follow with Person 3's block library/reordering and Person 4's inline editing/preview, all sharing one portfolio state.
6. Add owner-scoped CRUD and exercise the complete save/reload flow before advancing to themes, publishing, PDF, uploads, dashboard duplication, and analytics.

The highest-priority implementation task is **authentication branch review and verification**, followed immediately by **FR-06 schema and static renderer design**. This audit did not modify application code. Per the prompt, application implementation should begin only after approval of the proposed task.

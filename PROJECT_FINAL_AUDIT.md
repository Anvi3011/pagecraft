# Pagecraft Final Audit — SRS v1.2

**Audit date:** 2026-12-21
**Branch:** `integration/core-application`
**Scope:** Source and automated-test review of the current working tree. This audit does not represent a live browser, production, cloud-storage, or database acceptance test.

## Summary

The frontend production build succeeds. The frontend `npm test` command runs both the Vitest suites and existing Node-built-in suites and passes 79 tests. Backend `npm test` passes 9 tests, backend source files pass `node --check`, and `git diff --check` passes. A local startup attempt reached the listening state but could not connect to the isolated local MongoDB instance; the health probe therefore did not establish database-backed readiness. Registry DNS failed during the latest security audit attempt, so dependency audit status is not current.

The implementation is suitable for a controlled manual review with configured services. It is **not deployment-ready**: database-backed flows, Cloudinary configuration and upload restrictions, rate limiting, browser accessibility/responsive behavior, PDF output, and current dependency advisories still need verification or completion.

## SRS coverage

| Requirement | Status | Source and evidence | Remaining work |
|---|---|---|---|
| **FR-01 Registration and login** | Implemented but not fully tested | `Frontend/src/pages/RegisterPage.jsx`, `LoginPage.jsx`, `Frontend/src/context/AuthContext.jsx`, `backend/src/services/auth.service.js`, `backend/src/controllers/auth.controller.js`, `backend/src/routes/auth.routes.js`, `backend/src/middleware/auth.middleware.js`, `backend/src/models/User.js`. Frontend auth page/context tests and `backend/test/auth.test.js` cover UI behavior, hashing/serialization, JWT and `req.user`. | No isolated database test exercises actual registration, successful/failed login, duplicate registration, and `/auth/me` end to end. Auth rate limiting is absent. |
| **FR-02 Pre-built section library and adding blocks** | Implemented and tested | `Frontend/src/components/editor/SectionLibrary.jsx`, `sectionLibraryState.js`, `portfolioBlockState.js`, `InsertSidebar.jsx`; `SectionLibrary.test.jsx`, `portfolioBlockState.test.js`, `sectionLibraryState.test.js`, `EditorShell.test.jsx`. | Browser interaction with the real drag-and-drop UI remains manual. AI sections and HTML paste are visibly labelled “SOON,” not presented as active features. |
| **FR-03 Drag-and-drop reordering** | Implemented but not fully tested | `Frontend/src/components/editor/SortableBlock.jsx`, `EditorCanvas.jsx`; `SortableBlock.test.jsx`, `SortableBlock.pan.test.jsx`, `EditorCanvas.drag.test.jsx`, `EditorShell.test.jsx`. Tests cover ordering and interaction state. | Reload persistence and pointer/keyboard operation in real browsers were not exercised in this audit. |
| **FR-04 Inline content editing** | Implemented but not fully tested | `Frontend/src/components/blocks/{HeaderBlock,AboutBlock,ProjectsBlock,ExperienceBlock,ContactBlock}.jsx`, `Frontend/src/components/editor/PropertiesInspector.jsx`; `PropertiesInspector.test.jsx`, `EditorShell.test.jsx`. Project and experience data fields, repeated entry add/remove, and block data editing are represented. | No browser test verified every field, live preview, save, and reload as one user flow. Verify unusual/additional project and experience fields with representative data. |
| **FR-05 Live preview** | Implemented and tested | `Frontend/src/components/blocks/PortfolioRenderer.jsx`, `Frontend/src/components/editor/EditorCanvas.jsx`, `EditorShell.jsx`; renderer and editor tests assert rendered content/order and editor state. | Real viewport behavior and visual parity were not browser-verified. |
| **FR-06 Persistent nested schema and dynamic rendering** | Implemented but not fully tested | `backend/src/models/Portfolio.js`, `backend/src/controllers/portfolio.controller.js`, `backend/src/routes/portfolio.routes.js`; `Frontend/src/services/api.js`, `EditorShell.jsx`, `PortfolioRenderer.jsx`. Schema preserves ordered blocks with IDs, type and mixed data; save validation limits block count, IDs and payload size. `serializedPortfolioSave.test.js` verifies serialization/coalescing of saves. | No isolated MongoDB integration test verified create/save/load/reload against a real database. |
| **FR-07 Fonts, colour schemes and layout templates** | Implemented but not fully tested | `Frontend/src/components/editor/portfolioThemeState.js`, `PropertiesInspector.jsx`, `PortfolioRenderer.jsx`; `portfolioThemeState.test.js`, `EditorShell.test.jsx`, and serialized-save tests. Tests confirm theme updates preserve blocks. | A database-backed theme save/reload and browser visual review remain outstanding. |
| **FR-08 Publishing at a public URL** | Implemented but not fully tested | `backend/src/controllers/portfolio.controller.js`, `backend/src/routes/public.routes.js`, `backend/src/routes/portfolio.routes.js`, `Frontend/src/pages/PublishedPortfolio.jsx`, `Frontend/src/components/editor/EditorShell.jsx`; `PublishedPortfolio.test.jsx`, `EditorShell.test.jsx`. Public lookup filters `published: true` and selects public fields; slug collision handling retries three times and returns 409 on exhaustion. | Publishing/unpublishing and reopening a URL were not verified against an isolated database or in a browser. `PUBLIC_APP_URL`/`CLIENT_URL` must be configured. |
| **FR-09 Formatted PDF export** | Partially implemented | `Frontend/src/pages/PublishedPortfolio.jsx` exposes “Print / Save PDF” using `window.print()`; print styling exists in `Frontend/src/App.css`. | This is browser print-to-PDF, not a generated/downloaded PDF workflow. Actual page breaks, typography, images and content in a saved PDF were not manually verified. |
| **FR-10 Dashboard and multiple portfolios, duplication, deletion** | Implemented but not fully tested | `Frontend/src/pages/Dashboard.jsx`, `Frontend/src/services/api.js`; dashboard tests cover mocked create/list, duplicate/delete, confirmation, refresh and errors. Backend routes and `backend/src/controllers/portfolio.controller.js` implement owner-scoped list/load/create/duplicate/delete. | No database integration test verified multi-portfolio persistence or cross-user denial. UI tests use mocked APIs and do not establish server ownership behavior. |
| **FR-11 Image uploads** | Partially implemented | `Frontend/src/services/api.js`, `PropertiesInspector.jsx`, `backend/src/controllers/upload.controller.js`, `backend/src/routes/upload.routes.js`; `backend/test/upload-signature.test.js` and frontend API tests cover signed configuration and client checks. Upload signature route requires auth. | Client MIME/size checks are not file-signature verification. Server issues a Cloudinary signature but does not inspect file bytes; actual Cloudinary upload preset enforcement, size limits, and allowed formats could not be verified without the configured cloud account. |
| **FR-12 Basic public visit counts** | Implemented but not fully tested | `backend/src/models/Portfolio.js`, `backend/src/controllers/portfolio.controller.js`; `backend/test/portfolio-analytics.test.js` covers atomic increment query, public-field selection, and short-lived anonymous deduplication cookie. Dashboard displays counts. | The atomic update and cookie behavior were mocked; no database-backed count or browser cookie behavior was tested. Counts are approximate visits, not unique people or analytics. |

## Interaction and accessibility review

Source inspection found working semantic navigation links in the landing page, login/register routes, dashboard editor links, public portfolio home link, public portfolio navigation and contact mail links. Section navigation is derived from actual block IDs in `PortfolioRenderer`; missing sections produce no section CTA. The “Say hello” contact link uses the configured contact email and a “Let’s connect” subject, and is omitted for missing/invalid email. The public page has a loading state, unavailable state, and print action.

Editor section insertion, properties controls, selection/reordering, pan/select, preview, viewport/zoom controls, save, publish, copy link and unpublish are wired in source. AI section generation and HTML paste are labelled “SOON”; an unused decorative breakpoint control and dead Invite action were removed. Dashboard duplicate and delete are wired through existing endpoints, deletion asks for confirmation, and actions disable while busy. Keyboard and responsive CSS/semantics were reviewed in source only; no claim of browser verification is made.

Accessibility source evidence includes labelled auth inputs, alert/status regions, named icon buttons, `aria-pressed`/expanded states, semantic anchors/buttons, and a global visible focus style in `Frontend/src/App.css`. Automated accessibility-tree checks and manual keyboard/screen-reader checks remain outstanding.

## Reliability and data integrity

`Frontend/src/components/editor/serializedPortfolioSave.js` serializes writes, retains only the latest pending snapshot, settles waiting callers after the latest successful save, and reports failures. `EditorShell.jsx` debounces changes, flushes the latest snapshot before publish, handles publish errors, and the shared API client times out requests after 30 seconds so save UI does not remain indefinitely pending. Tests cover queue order/coalescing, failure followed by retry, exact blocks/theme snapshot, editor save indicator, and publish-after-save ordering.

The frontend test suite does not prove that MongoDB acknowledged data or that reload retrieves it. Startup against `mongodb://127.0.0.1:27017/pagecraft_isolated_smoke` logged a local connection refusal; no shared Atlas database was used. Thus save/reload, owner isolation, public access and real publish/unpublish remain database integration checks.

## Security review

- JWT utility and middleware are in `backend/src/utils/jwt.js` and `backend/src/middleware/auth.middleware.js`. Middleware sets exactly `{ id, role }`; authenticated portfolio/upload routes use `protect`.
- Portfolio owner filters use `req.user.id` on load, update, list, publish, unpublish, duplicate and delete in `backend/src/controllers/portfolio.controller.js`. Public lookup requires `published: true` and selects title/theme/blocks/timestamps, not owner fields.
- `User.passwordHash` is `select: false` and removed by `toJSON` and `toObject` transforms in `backend/src/models/User.js`. Auth service explicitly selects the hash only for password comparison and formats safe responses.
- Portfolio input validation limits known block types, unique IDs, count and serialized payload size. React text rendering is escaped by React. A full sanitizer/security penetration test was not run.
- CORS uses the configured `CLIENT_URL` origin list (localhost default for development), credentials and an explicit methods/header list in `backend/src/app.js`. Responses now disable `X-Powered-By` and set nosniff, frame denial, referrer and permissions policy headers. `backend/test/security-headers.test.js` checks those headers. There is no rate limiting; add production-grade rate limits for auth and upload endpoints before deployment.
- Upload signatures keep the Cloudinary secret server-side, but the upload itself is client-to-cloud and server-side file-byte/signature validation is absent. Treat Cloudinary upload preset restrictions as an external configuration dependency until verified.
- Secrets were not read or included in this report. `.env.example` files are templates; real deployment environment values were not inspected.
- A fresh registry-backed audit could not complete because npm registry DNS returned `ENOTFOUND`. The existing `backend/audit-report.json` is historical, not a fresh audit. Earlier recorded audit findings included critical MongoDB driver advisories; their current status must be checked once registry access works.

## Checks executed

| Check | Result |
|---|---|
| Frontend `npm test` | **Passed** — 16 Vitest files, 61 tests; plus 3 Node test suites, 18 tests. Total: **79 passed, 0 failed**. |
| Frontend `npm run build` | **Passed** — Vite 6.4.6 production build, 1,642 modules transformed. |
| Backend `npm test` | **Passed** — 9 tests, 0 failed. |
| Backend source syntax (`node --check` for `backend/src/**/*.js`) | **Passed**. |
| Backend startup/health | Server reached listening state on isolated local configuration; local MongoDB refused connection and health probe did not establish DB readiness. **Not passed as an end-to-end health check.** |
| `git diff --check` | **Passed**; Git emitted only existing LF-to-CRLF working-copy notices. |
| Fresh `npm audit` | **Blocked** by registry DNS (`ENOTFOUND registry.npmjs.org`); no current vulnerability count claimed. |
| Live browser, real database, Cloudinary | **Not run**. |

The Vitest configuration now discovers `.test.js` and `.test.jsx` files. Existing Node-built-in suites are explicitly run by the frontend `npm test` script rather than being incorrectly loaded as Vitest suites. The fork pool and 15-second test timeout avoid false timeouts in the Windows runner.

## Files changed during this audit

Audit-specific changes made during this audit:

- `Frontend/src/services/api.js` and `Frontend/src/services/api.test.js` — bounded API timeout and regression coverage so stalled requests leave pending UI states.
- `Frontend/src/components/editor/serializedPortfolioSave.js`, `serializedPortfolioSave.test.js`, `EditorShell.jsx`, and `EditorShell.test.jsx` — serialize/coalesce saves, preserve latest snapshot, and flush before publish with regression coverage.
- `Frontend/src/components/editor/EditorTopbar.jsx` — wire publishing/copy feedback and remove the non-functional Invite action.
- `Frontend/src/components/editor/InsertSidebar.jsx` and `EditorCanvas.jsx` — clearly mark unavailable AI/HTML tools and remove a decorative non-action control.
- `Frontend/src/App.css` — visible focus treatment.
- `backend/src/app.js` and `backend/test/security-headers.test.js` — add baseline browser security headers and verify them.
- `Frontend/src/context/AuthContext.test.jsx` — cover session restoration, invalid token cleanup, logout and expired-session handling.
- `Frontend/vitest.config.js` — discover Vitest `.js` and `.jsx` tests, exclude Node-runner suites, constrain workers and raise the timeout for this environment.
- `Frontend/package.json` — run the three existing Node test suites after Vitest.
- `PROJECT_FINAL_AUDIT.md` — this evidence-based audit.

The worktree already contained other integration changes before these audit-specific edits. They were preserved; this report does not attribute those pre-existing changes to this pass.

## Manual checks required

1. With a disposable local MongoDB database, register a user, log in, reload `/dashboard`, and verify `/auth/me` restoration and logout.
2. Create two portfolios; edit all block fields, add/remove/reorder blocks, alter theme, wait for save, reload, and compare exact order/content/theme. Simulate slow, failed and expired-token requests.
3. Verify a second user cannot read, edit, duplicate, publish, unpublish or delete the first user’s portfolio.
4. Publish, open `/published/:slug` logged out, verify content/theme/order and public fields, unpublish, and confirm the old URL is unavailable. Verify copy-link behavior and clipboard fallback.
5. Test project image upload with allowed and disallowed files against the configured Cloudinary preset; inspect size/type restrictions and persisted HTTPS URL.
6. Print/save a real portfolio as PDF and inspect page breaks, images, text and theme.
7. At desktop/tablet/mobile widths, use keyboard-only navigation and a screen reader through auth forms, dashboard, editor, section library, properties inspector, public navigation and publish controls. Confirm focus visibility and no clipped or unreachable controls.
8. Once registry DNS works, run fresh frontend/backend `npm audit`, review production dependency paths and resolve or document remaining advisories.

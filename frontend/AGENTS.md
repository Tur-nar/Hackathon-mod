<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AGENTS.md
 
This file defines how an AI coding agent should work in this codebase. It is not a tutorial — assume competence, skip explanations of basics, and follow these conventions without asking permission for things already decided here.

## 1. Project Context
 
- **Project name:** Hackathon
- **One-line description:** Hackathon is a multi-collaborative coding system
- **Package manager:** npm 
- **Node version:** v26.4.0
- **Next.js version:** v16.2.10
- **Deployment target:** Vercel
---
 
## 2. Tech Stack
 
- **Framework:** Next.js (App Router only — no Pages Router, no exceptions)
- **Language:** TypeScript, strict mode
- **UI components:** shadcn/ui
- **Styling:** Tailwind CSS
- **Server state / data fetching:** TanStack Query (React Query) v5
- **Icons:** Lucide React
- **Animation:** Framer Motion and/or GSAP (see §8 for when to use which)
- **Forms:** React Hook Form + Zod (assumed default unless project says otherwise)
Do not introduce a different UI library, animation library, data-fetching library, or icon set without being asked. If something in this stack seems wrong for a task, say so — don't silently swap it.
 
---
 
## 3. Workflow: Session Discipline (JSM Skills)
 
This project uses [JSM Skills](https://github.com/JavaScript-Mastery-Pro/skills) — slash commands that enforce engineering discipline across sessions. Already installed
 
If these commands are available, follow this loop by default. Don't skip steps to move faster — that's the exact failure mode these skills exist to prevent.
 
- **`/architect`** — run before building anything non-trivial (new feature, new component, non-trivial refactor). Think through the approach like a senior engineer, surface decisions, produce a plan, get it confirmed before writing code. Skip only for trivial fixes (typos, one-line changes).
- **`/review`** — run after building any feature, before considering it done. Checks plan alignment, system integrity, and production readiness. Working ≠ correct — don't self-certify a feature as complete without this pass.
- **`/imprint`** — run after building any UI component. Captures the visual patterns (spacing, variants, tokens, composition style) into `ui-registry.md` so later components stay visually consistent with what already exists. When first working in an existing/unfamiliar codebase, run `/imprint audit` first to establish a baseline and surface existing inconsistencies before adding anything new.
- **`/remember`** — bookends every session. `/remember restore` at the start to reload prior context (confirm it before continuing), `/remember save` at the end to compress what matters into `memory.md`. Don't assume continuity between sessions without doing this.
- **`/recover`** — reach for this when something breaks, instead of immediately debugging. It diagnoses which failure mode you're actually in:
  - **Targeted fix** — isolated issue, find root cause, fix precisely.
  - **Hard reset** — session/context got polluted, stop patching, start the feature fresh.
  - **Rethink** — the foundation itself is wrong; no amount of debugging the current approach will help.

**Default loop:** `/architect → build → /review → ship`, with `/imprint` after every UI component and `/remember` at both ends of a session.
 
---
 
## 4. Core Principles
 
1. **Server Components by default.** Only add `"use client"` when the component actually needs interactivity, browser APIs, hooks, or event handlers. Push client boundaries as far down the tree as possible — don't make a whole page client just because one button needs `onClick`.
2. **Server state lives in TanStack Query. Client/UI state lives in React state.** Never `useState` + `useEffect` to mirror data that a query already owns. If you catch yourself writing `useEffect` to sync data, stop — there's almost always a better pattern.
3. **No premature abstraction.** Don't build a generic `<DataTable>` or config-driven system for one use case. Duplicate twice before abstracting.
4. **Composition over configuration.** Prefer small composable components over components with 15 boolean props.
5. **Type safety is non-negotiable.** No `any`. No `@ts-ignore` without a comment explaining why. Infer types from Zod schemas / API responses rather than hand-writing parallel interfaces.
6. **Verify, don't assume.** Confirm a package actually exists before installing it, confirm a backend response/DTO shape against real types or existing `.api.ts` code before inventing one, and confirm an existing pattern in the codebase before introducing a new one. AI agents have a well-documented tendency to generate plausible-sounding but wrong specifics (package names, API shapes, config options) — treat anything not directly verified as a guess, not a fact (see §12, §16).
---
 
## 5. Folder Structure
 
```
my-app/
├── app/                          # Next.js App Router — all your pages live here
│   ├── (auth)/                   # Route group: public pages (no sidebar/navbar)
│   ├── (dashboard)/              # Route group: protected pages (with sidebar/navbar)
│   │   ├── layout.tsx            # Shared layout for all dashboard pages
│   ├── layout.tsx                # Root layout — wraps EVERYTHING (providers go here)
│   ├── page.tsx                  # Landing page /
│   └── not-found.tsx             # 404 page
│
├── components/                   # All reusable UI components
│   ├── ui/                       # Auto-generated by Shadcn — DO NOT manually edit
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── dialog.tsx
│   │   └── ...
│   │
│   ├── common/                   # Components shared across the whole app
│   │   ├── Navbar.tsx
│   │   ├── Sidebar.tsx
│   │   ├── PageHeader.tsx
│   │   ├── LoadingSpinner.tsx
│   │   └── EmptyState.tsx
│   │
│   ├── forms/                    # Reusable form components
│   │   ├── LoginForm.tsx
│   │   ├── RegisterForm.tsx
│   │   └── NoteForm.tsx
│
├── hooks/                        # Custom React hooks and api queries
│   ├── auth/
│   │   ├── useLogin.ts
│   │   ├── useRegister.ts
│   │   └── useLogout.ts
│   └── notes/
│       ├── useNotes.ts
│       ├── useNote.ts
│       ├── useCreateNote.ts
│       ├── useUpdateNote.ts
│       └── useDeleteNote.ts
│
├── lib/                          # Core utilities and configuration
│   ├── api/
│   │   ├── client.ts             # Axios instance (the configured HTTP client)
│   │   ├── auth.api.ts           # All auth-related API calls
│   │   └── notes.api.ts          # All notes-related API calls
│   ├── query-client.ts           # TanStack Query global configuration
│   └── utils.ts                  # Shadcn's utility function (cn helper) + your helpers
│
├── providers/                    # React context providers
│   ├── QueryProvider.tsx         # Wraps the app with TanStack Query
│   └── AuthProvider.tsx          # Wraps the app with auth state
│
├── store/                        # Zustand global state (client-side only)
│   └── auth.store.ts             # Stores token, current user, isLoggedIn
│
├── types/                        # TypeScript type definitions
│   ├── auth.types.ts
│   ├── note.types.ts
│   └── api.types.ts              # Generic API response shapes
│
├── constants/                    # App-wide constant values
│   ├── routes.ts                 # All page URL strings in one place
│   └── query-keys.ts             # All TanStack Query keys in one place
│
├── middleware.ts                 # Next.js middleware (route protection at the server level)
├── .env.local                    # Local environment variables (never commit this)
├── .env.example                  # Template showing what env vars are needed (commit this)
├── components.json               # Shadcn configuration file
└── tailwind.config.ts
```
 
**This is type-first at the top level, not feature-first** — `components/`, `hooks/`, `lib/`, `types/`, and `constants/` are separated by kind, and a feature's pieces live in their respective folder rather than one shared feature directory. Within that:
 
- **`hooks/`** groups by feature once a feature has more than a couple of hooks (`hooks/auth/`, `hooks/notes/`). One hook per operation inside (see §7).
- **`lib/api/`**, **`types/`**, and **`components/forms/`** stay flat — one file per feature/domain (`notes.api.ts`, `note.types.ts`, `NoteForm.tsx`), not a nested folder per feature. Don't create a folder for a single file.
- **`constants/query-keys.ts`** is the single source of truth for every TanStack Query key across the app — key factories are not scattered per feature (see §7).
- **`constants/routes.ts`** is the single source of truth for route path strings — don't hardcode path strings in components or `<Link>`s.
- **`providers/`** holds context providers composed once in the root `app/layout.tsx` — don't wrap providers ad hoc lower in the tree unless a provider is genuinely scoped to one route group.
- **`store/`** holds Zustand stores for global, client-only state (auth token, current user, cross-cutting flags) — not a dumping ground for state a single component or route owns (see §4).
- **`middleware.ts`** handles route protection at the server/edge level — if middleware already guards a route group, don't duplicate the same auth check again inside every page.
 
---
 
## 6. shadcn/ui Conventions
 
- **shadcn is the default for every UI need — check it first, always.** Before writing custom markup or reaching for a native browser API, check whether shadcn already has the component (dialog, dropdown, popover, tooltip, accordion, tabs, alert, toast, select, command palette, etc.) and use it. Only fall back to hand-built/default-styled elements when shadcn genuinely has no equivalent — and even then, style the fallback with the project's existing Tailwind/shadcn tokens so it doesn't look bolted on.
- **Never use native browser dialogs.** No `alert()`, `confirm()`, or `prompt()` — use shadcn's `Dialog` or `AlertDialog` instead.
- **Toasts always go through shadcn's Sonner-based toast** (`components/ui/sonner.tsx`, wrapping the `sonner` package) — not `react-hot-toast`, `react-toastify`, or the older deprecated shadcn `use-toast` hook.
- Primitives in `components/ui/` are generated, not hand-authored. Don't rewrite their internals to add one-off behavior — **wrap and extend** instead of modifying in place.
  - Exception: applying the project's design tokens/theme once at setup time is expected editing, not a violation.
- Use `cva` (class-variance-authority) for component variants, matching the pattern shadcn already uses — don't invent a parallel variant system.
- Always use the `cn()` utility for conditional/merged classNames. Never string-concatenate classNames.
- Compose shadcn primitives into feature components rather than passing huge prop objects into the primitive itself.
---
 
## 7. TanStack Query Conventions
 
- **All query keys live in `constants/query-keys.ts`.** One factory per resource, all in the same file — not scattered per feature. This is the structure's single source of truth for keys; don't create a parallel factory elsewhere:
```ts
// constants/query-keys.ts
export const noteKeys = {
  all: ['notes'] as const,
  lists: () => [...noteKeys.all, 'list'] as const,
  list: (filters: NoteFilters) => [...noteKeys.lists(), filters] as const,
  detail: (id: string) => [...noteKeys.all, 'detail', id] as const,
};
```
 
- **API call functions live in `lib/api/<feature>.api.ts`** (e.g. `notes.api.ts`), built on the shared Axios instance in `lib/api/client.ts`. That instance owns interceptors — attaching the auth token, normalizing error shapes — so don't duplicate that logic inside individual `.api.ts` files.
- **One hook per operation, grouped by feature under `hooks/`.** `hooks/notes/useNotes.ts`, `useNote.ts`, `useCreateNote.ts` — not one giant hook doing everything. Each hook calls its feature's `.api.ts` functions and uses the matching key from `query-keys.ts`; don't call Axios directly from a hook or component.
- **Mutations invalidate, don't refetch manually.** Use `queryClient.invalidateQueries({ queryKey: noteKeys.lists() })` in `onSuccess`. Reach for optimistic updates only when the UX genuinely needs it — don't add complexity by default.
- **Never fetch in `useEffect`.** If you're tempted to, it's a query. No exceptions.
- **Server Components can prefetch.** Use `prefetchQuery` + `HydrationBoundary` for initial page data instead of client-side-only fetching where SSR matters (SEO pages, above-the-fold content).
- Centralize `QueryClient` config (staleTime, retry, error handling) in `lib/query-client.ts`, wired up via `providers/QueryProvider.tsx` — don't override defaults inline unless a query has a real reason to differ.
- Handle loading/error/empty states explicitly for every query consumer. No silent `data?.map(...)` that quietly renders nothing on error.
---
 
## 8. Animation: Framer Motion vs GSAP
 
Pick per-task, not per-project — both can coexist.
 
**Use Framer Motion when:**
- The animation is driven by React state/props (enter/exit, conditional rendering, `AnimatePresence`)
- It's a small, declarative, component-scoped interaction (hover, tap, layout shift, modal/drawer transitions)
- You want animations that stay in sync with React's render cycle

**Use GSAP when:**
- You need complex, sequenced timelines (multi-step, scrubbed, or scroll-driven via ScrollTrigger)
- You're animating outside React's render loop — canvas, SVG paths, imperative DOM sequences
- It's a marketing/landing page hero or something with heavy choreography that would be awkward as declarative React state

**Guardrails for both:**
- Respect `prefers-reduced-motion` — always provide a reduced/no-motion path for meaningful UI (not just decorative flourishes).
- Don't animate for animation's sake. If it doesn't communicate state change or guide attention, skip it.
- Keep durations short (150–300ms for UI feedback; longer is fine for hero/marketing moments only).
- Clean up GSAP contexts/timelines and ScrollTriggers on unmount — don't leak animations across route changes.
- Lazy-load GSAP plugins and heavy Framer Motion features on pages that don't need them — don't ship animation weight to every route by default.
---
 
## 9. Icons
 
- Lucide React only. No mixing in Heroicons, Font Awesome, or inline custom SVGs unless it's a brand/logo mark Lucide doesn't have.
- Size icons via className (`className="h-4 w-4"`), not the `size` prop, to stay consistent with Tailwind sizing scale used elsewhere.
- Icon-only buttons always get an `aria-label` or `sr-only` text — never ship an icon button with no accessible name.
---
 
## 10. Styling
 
- Tailwind utility-first. No CSS modules, no styled-components, no inline `style={{}}` unless the value is genuinely dynamic/computed (e.g. a calculated width from JS).
- Use the project's theme tokens (CSS variables from `globals.css` / shadcn theme) for colors — don't hardcode hex values in components.
- Responsive design is mobile-first (`className="text-sm md:text-base"`, not the reverse).
---
 
## 11. Accessibility (non-negotiable, not a nice-to-have)
 
- Semantic HTML first — `<button>` not `<div onClick>`, real headings, real lists.
- All interactive elements are keyboard-reachable and show a visible focus state.
- Forms have associated `<label>`s (shadcn Form components handle this — don't bypass them).
- Images have meaningful `alt` text or `alt=""` if purely decorative.
- Color is never the only signal (pair with icon/text for status, errors, etc.).
---

## 12. Security
 
Frontend AI-generated code carries a measurably higher rate of security defects than human-written code, and it introduces a supply-chain risk humans didn't have to think about: agents confidently suggesting packages that don't exist. Both are addressed here, concretely, rather than left as general good intentions.
 
- **The access token never touches persistent client storage.** It lives in memory only — as in-memory Zustand state in `store/auth.store.ts`, not wrapped in `persist` middleware, and never written to `localStorage` or `sessionStorage`. The refresh token lives in an HttpOnly, Secure, SameSite cookie set by the backend; the frontend never reads or writes it directly, it just relies on the browser sending it automatically. This is the current standard (access-in-memory + refresh-in-HttpOnly-cookie) specifically because anything reachable from `localStorage` is readable by any script that executes on the page — including a compromised dependency, not just a classic XSS payload.
- **Verify a package exists before installing it — every time.** AI coding agents have a well-documented tendency to hallucinate plausible-sounding package names (conflating two real packages, or inventing one that "sounds right"). Attackers pre-register those exact hallucinated names on npm as malware, a technique called slopsquatting. Before adding any new dependency: confirm it exists on the actual registry, confirm the name matches what you intended rather than a lookalike, and be skeptical of a package with no real publish/usage history. Don't install something purely because the name pattern-matches.
- **Never render unsanitized input via `dangerouslySetInnerHTML`.** If rich text rendering is genuinely required, use an explicit sanitizer (e.g. DOMPurify) — don't pass raw user or API content straight through.
- **Validate external data at the boundary with Zod** — API responses, form input, and URL/search params — rather than trusting a shape just because a `.api.ts` function's TypeScript return type says so. A type annotation is not runtime validation.
- **Don't log tokens, passwords, or full API responses containing user PII** to the console or to third-party analytics/error-tracking tools.

---
 
## 13. Performance
 
- Use `next/image` for all images, `next/font` for all fonts. Never raw `<img>` tags or `@font-face` by hand.
- Dynamic import (`next/dynamic`) heavy client-only components (charts, GSAP-heavy sections, rich text editors) so they don't bloat initial JS.
- Don't reach for `useMemo`/`useCallback` reflexively — only when there's a measured or obvious re-render cost.
- Be conscious of bundle size when importing from GSAP/Framer Motion — import specific plugins/features rather than the entire kitchen sink where the library allows it.
---
 
## 14. Code Style
 
- Named exports everywhere, **except** Next.js files that require default exports (`page.tsx`, `layout.tsx`, `not-found.tsx`, etc.).
- File names: kebab-case (`user-profile-card.tsx`). Component names: PascalCase (`UserProfileCard`).
- Prefer early returns over nested conditionals.
- Types live in `types/` as flat, per-domain files (`auth.types.ts`, `note.types.ts`), plus `api.types.ts` for generic response shapes — this structure doesn't use feature folders, so don't co-locate types elsewhere.
---

## 15. Testing
 
Frontend AI-generated code has a well-documented pattern: validation, error handling, and edge cases look implemented but are only partially there, and "test coverage" often means tests that don't actually assert anything meaningful. This section exists to stop that specific failure mode.
 
- **Stack:** Vitest + React Testing Library for unit/component tests, Playwright for e2e — assumed default unless the project specifies otherwise.
- Every new hook, component, and API function ships with a test for its primary behavior **and** its primary failure mode — not just the happy path. A feature isn't done on a successful manual click-through; see §16 and the `/review` step in §3.
- Test observable behavior — what a user can see, click, or type — not implementation details like internal state or private functions. If an internals-only refactor with no behavior change breaks a test, the test was checking the wrong thing.
- A test that only renders a component and asserts it doesn't crash is not a test. Assert on real output, interaction, or resulting state.
- Run the project's test, lint, and typecheck commands before considering any feature complete. A failure in any of them is blocking — not a "follow-up," not something to mention and move past.

---
 
## 16. Guardrails for the Agent Specifically
 
- **Don't install new dependencies** (UI libs, animation libs, state managers, fetch wrappers) without flagging it first — this stack is deliberate. When you do add one, verify it actually exists first (§12).
- **Don't bypass TanStack Query** by fetching directly inside components "just this once."
- **Don't hand-edit generated shadcn primitives** to solve a one-off styling problem — wrap them instead.
- **Don't default to client components.** Justify every `"use client"`.
- **Don't invent API/DTO shapes.** If the backend contract isn't visible in context, check existing types or `.api.ts` calls before guessing a response shape — ask rather than assume.
- **Ask before large structural changes** (folder restructures, routing changes, state architecture shifts) — implement small/medium changes directly.
- **Match existing patterns in the codebase** over what's "technically more correct" — consistency beats individual optimality across a shared repo.
- **Don't skip `/architect` or `/review`** (§3) to move faster on anything beyond a trivial change — that shortcut is exactly what produces confidently-wrong code.
- **Don't mark anything done without lint, typecheck, and tests passing** (§15) — "it renders" is not "it works."
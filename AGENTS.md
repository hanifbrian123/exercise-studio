<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project Instructions & Developer Guidelines

## 1. User & Communication Profile
- **Primary Goal:** Learning React, TypeScript, Next.js (App Router), and Prisma through hands-on, practical development of the Lumina Exam Studio application.
- **Previous Background:** The user has a background in **Laravel** (PHP, MVC, Blade, Eloquent ORM). Where applicable, connect Next.js/React/Prisma concepts to familiar Laravel patterns (e.g. comparing App Router file routing to `routes/web.php` + Controllers, Server Components to Blade templates, and Prisma to Eloquent models/migrations) to accelerate conceptual understanding.
- **Language Learning (English Practice):** The user's native language is Indonesian and they are actively practicing English in this workspace.
  - **Correction Policy:** Whenever the user writes a message with grammatical slips, unnatural phrasing, or unclear sentences, provide a friendly, constructive "English Feedback" section at the top or bottom of your response with gentle corrections and natural phrasing suggestions. Always remain encouraging and supportive.

## 2. Personal Folder Organization (`personal_folder/`)
- `personal_folder/` is strictly for the user's personal notes, ideas, prototypes, and study materials.
- **Organization Rule:** Always keep `personal_folder/` clean and well-structured.
  - Never dump loose files into the root of `personal_folder/`.
  - Use appropriate subdirectories (e.g., `personal_folder/plans/`, `personal_folder/notes/`, `personal_folder/docs/`).
  - Maintain consistent, descriptive file naming conventions.

## 3. Step-by-Step Learning Methodology
- **No Monolithic Dumps:** Never generate or implement the entire project at once.
- **Incremental Steps:** Break down features into digestible, bite-sized tasks.
- **Educational Explanations:** Explain *why* certain patterns or tools are chosen (e.g., explaining `useState` vs `useReducer`, Server Components vs Client Components, TypeScript generics, Prisma queries, etc.).
- **Interactive Checkpoints:** Allow the user to review, test, understand, and verify each step before proceeding to the next.

## 4. Best Practices & Clean Code Principles
Writing clean, maintainable, and type-safe code is a primary educational and architectural objective of this repository. Every agent working in this codebase must strictly adhere to the following standards:

### A. TypeScript Best Practices & Type Safety
- **Zero Tolerance for `any`:** Never use `any`. If a type is truly dynamic or uncertain, use `unknown` accompanied by explicit type narrowing, type guards (`val is T`), or schema validation with Zod.
- **Strict Domain Modeling:** Define dedicated, reusable domain types in `types/` (e.g., `types/exam.ts`). Business logic and UI components must consume these single sources of truth.
- **Discriminated Unions for Complex UI & Async States:**
  - Avoid multiple disconnected boolean flags (e.g., `isLoading`, `isError`, `isSuccess`).
  - Use discriminated union state machines instead:
    ```typescript
    type AsyncState<T> =
      | { status: 'idle'; data: null; error: null }
      | { status: 'loading'; data: null; error: null }
      | { status: 'success'; data: T; error: null }
      | { status: 'error'; data: null; error: string };
    ```
- **Explicit Interfaces & Component Props:** Always define an explicit `interface [ComponentName]Props` for every React component. Avoid implicit `any` props or unconstrained prop spreading.
- **Defensive Type Narrowing:** Use built-in TypeScript narrowing guards (`typeof`, `instanceof`, `'property' in obj`, `Array.isArray()`) and custom type predicates rather than dangerous type assertions (`as SomeType`).
- **Immutability by Default:** Prefer `readonly` arrays and properties where state should not be mutated in place.

### B. React 19 & Component Architecture
- **Single Responsibility Principle (SRP):**
  - A component should have one reason to change.
  - If a component grows past ~150-200 lines or manages multiple concerns (e.g., rendering layout + running timers + handling network requests), break it down into focused sub-components.
- **Separation of Concerns (Container/Presenter & Custom Hooks):**
  - Keep presentation (dumb UI components) separate from stateful business logic.
  - Extract complex workflows (such as exam timing, choice randomization, score calculation, and question navigation) into dedicated custom hooks (e.g., `hooks/useExamEngine.ts`, `hooks/useCountdownTimer.ts`).
- **Predictable State & Derived State:**
  - **Never sync state that can be computed during render.** (e.g., do not store `unansweredCount` in a `useState` if it can be derived with `questions.filter(...).length` from the answers map).
  - Use `useReducer` instead of sprawling multiple `useState` calls when actions transition across multiple inter-dependent fields.
- **Pure Utility Functions:**
  - Keep business calculations (e.g., score percentage, elapsed time formatting, question shuffling) in pure, stateless utility functions inside `lib/utils/`. This guarantees predictable behavior and simplifies unit testing.
- **Prop Drilling Mitigation:**
  - Avoid drilling props deeper than 2-3 levels. Use component composition (passing JSX children) or lightweight React Context where appropriate for localized feature trees.

### C. Next.js 16 (App Router) Best Practices
- **Default to Server Components (RSC):**
  - All components in the `app/` directory are Server Components by default.
  - Keep data-fetching, heavy dependencies, and static layouts on the server to minimize client bundle size.
- **Push `"use client"` Down the Component Tree:**
  - Never mark an entire page as `"use client"` if only a small button, input, or modal needs interactivity.
  - Keep the parent page as a Server Component and import interactive leaf components marked with `"use client"`.
- **Safe Server Actions & Schema Validation:**
  - Expose mutations through Server Actions (`actions/`) or dedicated Route Handlers.
  - Always validate all input payloads using **Zod** schemas before executing any database queries or mutations.
- **Graceful Loading & Error Boundaries:**
  - Leverage App Router conventions (`loading.tsx`, `error.tsx`, `not-found.tsx`) to provide smooth visual feedback and handle edge cases gracefully.

### D. Prisma 7 & Database Best Practices
- **Prisma Client Global Singleton:**
  - Maintain a single shared `PrismaClient` instance via `lib/prisma.ts` to avoid exhausting database connection pools during Next.js Hot Module Replacement (HMR).
- **Lean Queries (Selective Fetching):**
  - Avoid fetching unnecessary columns or large relations. Use Prisma's `select` or `include` deliberately to retrieve only the data the consumer requires.
- **Transactional Integrity:**
  - When performing operations that alter multiple related records (e.g., submitting an exam attempt and inserting individual answers), always wrap them in a Prisma transaction (`prisma.$transaction([...])`).
- **Separation of Data Access Layer:**
  - Encapsulate Prisma queries within dedicated data-access services or actions (e.g., `lib/db/questions.ts`). UI components should never invoke Prisma directly.

### E. General Clean Code Principles
- **Meaningful, Intention-Revealing Naming:**
  - Variables, functions, and components must clearly explain their intent.
  - Avoid cryptic abbreviations: use `calculateAccuracyPercentage` instead of `calcPct`, `isTimeExpired` instead of `exp`.
  - Use boolean prefixes: `isAnswered`, `hasTimeLimit`, `canSubmit`, `shouldShuffle`.
- **Small, Focused Functions:**
  - Aim for functions that do one thing well, ideally under 20-30 lines.
  - Avoid nested ternary operators and deeply nested `if/else` ladders. Use early returns (guard clauses) to reduce cognitive load:
    ```typescript
    // Good: Early exit guard clause
    if (!questionSet) {
      return null;
    }
    ```
- **Avoid Magic Numbers and Strings:**
  - Extract literals into named constants or configuration objects:
    ```typescript
    export const LOW_TIME_WARNING_THRESHOLD_SECONDS = 60;
    export const DEFAULT_EXAM_DURATION_MINUTES = 15;
    ```
- **DRY (Don't Repeat Yourself) with the "Rule of Three":**
  - Extract shared logic into reusable helpers or components once a pattern repeats three times, avoiding premature over-abstraction.
- **Comments Explain "Why", Code Explains "What":**
  - Write expressive code that reads like clear English.
  - Reserve comments for explaining non-obvious design choices, business rules, or architectural trade-offs.

## 5. Git & Version Control Guidelines
- **Atomic Commits:** Break down large tasks or features into small, logical, and atomic commits. Avoid committing massive unrelated changes together.
- **Single Responsibility Commits:** Each commit should address a single concern (e.g., defining a type, creating a UI component, adding a database migration).
- **Conventional & Clear Messages:** Use clear, descriptive commit messages following conventional commit style (e.g., `feat: ...`, `fix: ...`, `docs: ...`, `refactor: ...`) so the git history reads like a clear progress journal.


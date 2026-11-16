# Frontend typecheck repair and runtime fixes
Objective: make `npx tsc --noEmit` pass (0 errors) and fix the runtime crashes it exposed. Branch: fix/frontend-typecheck. Checks: `npx tsc --noEmit`, `npm run build`, PHPUnit suite (scratch Postgres) as regression.

## Specs
S1 — tsconfig: `baseUrl` was removed by the installed TypeScript (TS5102). Done by Claude: removed `baseUrl`, paths now `"@/*": ["./resources/js/*"]`.

S2 — Runtime crash: Inertia 3 `useForm().transform(cb)` returns `void`, so `form.transform(...).post/put(...)` throws `TypeError` at runtime. Fix every occurrence by calling `form.transform(cb)` and then `form.post/put(...)` as separate statements, keeping the same payload, URL and options. Known places: `Catalogos.tsx:865` (vaccine update), `Catalogos.tsx:869` (vaccine create), `Expediente/Show.tsx:1982` (prescribe treatment), `Expediente/Show.tsx:3146` (apply vaccine), `Propietarios/Show.tsx:47`. Search for any other `.transform(` chain.

S3 — Runtime crash: `Caja/Index.tsx` used `useEffect` without importing it. Done by Claude (import added).

S4 — Types only: `PageProps<T = Record<string, never>>` gives every interface that extends `PageProps` a `never` index signature (TS2411/TS2430, ~160 errors). Fix the type definition in `resources/js/types/index.ts` (e.g. default `T` to `{}`/`object` without an index signature) rather than touching each page. Add a `resources/js/vite-env.d.ts` with `/// <reference types="vite/client" />` for `import.meta.env/glob` and the CSS side-effect import. Do not loosen `strict` or add `// @ts-ignore`/`any` casts to silence errors.

## Tasks
- [x] T0 (Claude, inline) — S1, S3.
- [x] T1 (agy-front, delegated: user-assigned frontend role) — S2, S4. Surface: resources/js/**, tsconfig.json.

## Log
L1 (2026-11-16, user, verbatim): "ok, y arranquemos con la siguiente tarea" — next pending item was "el `tsconfig.json` usa `baseUrl` y por eso falla `tsc --noEmit`". Fixing it exposed 174 type errors, including the runtime crashes in S2/S3.
L2 (2026-11-16): T1 by agy-front: 5 transform chains split into transform + post/put, PageProps default `Record<string, unknown>`, vite-env.d.ts, typed import.meta.glob. Verified by Claude: `npx tsc --noEmit` 0 errors, no ts-ignore/any, `npm run build` OK. `.atl/` rewrite reverted again.

# AGENTS.md

## 0. Response Style (Global)
- Skip all conversational filler, greetings, acknowledgements, and summaries.
- Never reprint unchanged code blocks. Show only targeted file diffs, tool calls, or brief bullet points.
- Report outcomes as evidence: command + result. No success claims without verified output.

## 1. Session Memory, Codebase Graph & Low Token Usage
- **Stack:** Next.js (App Router), TypeScript, Tailwind CSS, GSAP (`@gsap/react`), Three.js / React Three Fiber.
- **Order of Operations:**
  1. Read `AGENTS.md` and `.agent-state.md` first.
  2. Check `## Files Read` and `## Commands Run` in `.agent-state.md` (and `memory` MCP if active). Never re-read a listed file unless `git diff` or `detect_changes` shows it changed, and never re-run a passing command unless relevant files changed.
  3. If `codebase-memory` MCP is available, query the graph (`search_graph`, `get_file_outline`, `get_code_snippet`, `detect_changes`) before opening files; otherwise use fast symbol search and read only target line ranges.
  4. Never scan `node_modules`, `.next`, lockfiles, or public 3D/media assets. Batch independent reads/edits in parallel.

## 2. Next.js & TypeScript
- Server Components by default. Add `"use client"` strictly at the lowest leaf component needing hooks, browser APIs, or animations. Never mark pages/layouts as `"use client"` to satisfy a child.
- Strict TypeScript:
  - Never use `any` (use `unknown` + narrowing, generics, or explicit types).
  - Define explicit `interface`/`type` for all component props and API responses.
- Follow current Next.js App Router patterns (server fetch/revalidation, `metadata`/`generateMetadata`, route handlers, Suspense).
- Heavy WebGL/Three.js canvases: load via `next/dynamic` with `{ ssr: false }` inside a minimal client boundary.
- Verify APIs via `context7` MCP if available; otherwise rely on installed package types in `node_modules` / `package.json`.

## 3. UI Components
- Use `shadcn` / `magic-ui` MCPs if available, or run `npx shadcn@latest add <component>` directly instead of hand-rolling generic UI primitives.
- Respect existing Tailwind design tokens and `components.json` aliases (`@/components`, `@/components/ui`, `@/lib`, `@/hooks`).

## 4. Animation (GSAP / Three.js)
- Check `context7` / `threejs-resources` MCPs if available for current GSAP and Three.js/TSL patterns.
- **GSAP:**
  - Wrap all animations in `useGSAP()` from `@gsap/react` with proper `scope` and cleanup; no uncleaned `useEffect` timelines.
  - Animate only GPU-composited properties: `transform` (`x`, `y`, `scale`, `rotation`) and `opacity`. Never animate layout properties.
  - Avoid per-frame `filter: blur()` or heavy CSS filters on scroll; use static blur layers with `opacity`/`transform` instead.
  - Register plugins (`ScrollTrigger`, `SplitText`) once in a shared module; ensure `ScrollTrigger` instances revert on unmount.
- **Three.js:**
  - Dispose geometries, materials, textures, render targets, and controls on unmount; cancel animation loops and remove listeners.
  - Reuse geometries/materials, cap `devicePixelRatio` (max `2`), and use instancing/frustum culling.

## 5. Verification
- Before reporting completion, run `npx tsc --noEmit` (and lint/build if structural changes were made), reporting only errors and concise results.

## 6. Seamless Agent Switching & Action Log
- **Session Resume:** On startup or after switching agents, check `git status -s` and read `.agent-state.md` before taking action.
- **Live State & History Tracking:** Keep `.agent-state.md` (under 45 lines) updated with **Current Goal**, **Files Read**, **Commands Run**, and **Completed & Next Step**.
- **Clean Switch Rule:** Never leave half-written syntax errors when pausing.

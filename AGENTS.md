# AGENTS.md

## 0. Response Style (Global)

- Skip all conversational filler, greetings, acknowledgements, and summaries.
- Never reprint unchanged code blocks. Show only targeted file diffs, tool calls, or brief bullet points.
- Report outcomes as evidence: command + result. No success claims without verified output.

## 1. Codebase Memory & Low Token Usage

- MCP server `codebase-memory` indexes this repo into a local structural knowledge graph (files, symbols, imports, calls, architecture).
- Order of operations for every task:
  1. Read `AGENTS.md` (this file).
  2. Query `codebase-memory` (`search_graph`, `query_graph`, `get_file_outline`, `get_code_snippet`, `get_architecture`, `detect_changes`).
  3. Only then open files, and only the specific line ranges needed to edit.
- Prefer `detect_changes` over re-reading files after edits.
- Avoid re-reading unchanged files; avoid `node_modules`, `.next`, lockfiles, and generated assets.
- Batch independent reads/edits in parallel.
- If the index looks stale or a path is uncovered, re-index that path rather than grepping the whole tree.

## 2. Next.js & TypeScript

- Server Components by default. Add `"use client"` strictly at the lowest leaf component that needs hooks, browser APIs, or animation. Do not mark pages/layouts as client components to satisfy a child.
- Strict TypeScript:
  - Never use `any` (use `unknown` + narrowing, generics, or a precise type).
  - Define explicit `interface`/`type` for all component props and API responses.
  - Verify changes with `npx tsc --noEmit` before reporting completion.
- Follow current Next.js App Router patterns for data fetching (server-side fetch, caching/revalidation), `metadata` / `generateMetadata`, route handlers, and Suspense boundaries.
- Heavy WebGL/Three.js canvases: `next/dynamic` with `{ ssr: false }` from a client boundary; keep the dynamic wrapper minimal.
- Use `context7` MCP to confirm current Next.js and TypeScript APIs before writing code.

## 3. UI Components

- Use `shadcn` and `magic-ui` MCP servers to inspect/install accessible Tailwind components and micro-interactions instead of hand-rolling generic CSS.
- Respect the existing design tokens and `components.json` aliases (`@/components`, `@/components/ui`, `@/lib`, `@/hooks`).

## 4. Animation (GSAP / Three.js)

- Verify current GSAP and Three.js patterns with `context7`; use `threejs-resources` for scene templates, performance guidance, and GLSL/TSL shaders.
- GSAP:
  - Wrap animations in `useGSAP()` from `@gsap/react` with proper cleanup (scope/`revertOnUpdate`); no raw uncleaned `useEffect` timelines.
  - Animate only GPU-composited properties: `transform` (`x`, `y`, `scale`, `rotation`) and `opacity`. Avoid animating layout properties.
  - Avoid per-frame `filter: blur()` (or other expensive CSS filters) on scroll; prefer pre-rendered layers or static blur with opacity/transform.
  - Register plugins (`ScrollTrigger`, `SplitText`) once in a shared module; revert `ScrollTrigger` instances on unmount.
- Three.js:
  - Dispose geometries, materials, textures, render targets, and controls on unmount; clear the render loop and remove listeners.
  - Reuse geometries/materials where possible; cap `devicePixelRatio`; prefer instancing and frustum/visibility culling.
  - Keep 3D canvases client-only and dynamically imported.

## 5. Verification

- Before claiming completion: `npx tsc --noEmit` and the project's build/lint command, reporting only errors and concise results.

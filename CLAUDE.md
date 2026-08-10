@AGENTS.md

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Deep Research Agent — a Next.js (App Router) app where a user asks a question, an AI agent
plans sub-questions, searches the web via the Exa API across multiple angles, and streams back
a cited markdown report with a running list of search steps and sources.

## Commands

```bash
npm run dev -- -p 3001   # start dev server (http://localhost:3001)
npm run build             # production build
npm run start -- -p 3001  # run production build
npm run lint               # eslint
```

The app should run on port 3001, not the Next.js default of 3000.

There is no test suite configured in this repo.

Required env vars (`.env.local`, gitignored): `OPENROUTER_API_KEY`, `EXA_API_KEY`, and optional
`OPENROUTER_MODEL` (defaults to `google/gemini-3-flash-preview`).

## Architecture

**Request flow**: `components/research/query-form.tsx` (client) calls `useChat` from
`@ai-sdk/react`, which POSTs the conversation to `app/api/research/route.ts`. That route calls
`streamText` (Vercel AI SDK) with the `researchModel` (OpenRouter, `lib/ai/provider.ts`), the
`researchSystemPrompt` (`lib/ai/system-prompt.ts`), and a single `webSearch` tool
(`lib/tools/web-search.ts`), then streams the result back as a UI message stream. The agent loop
is capped at 8 steps via `stopWhen: stepCountIs(8)`.

**Search tool**: `lib/tools/web-search.ts` wraps `lib/exa/client.ts#exaSearch`, which calls the
Exa API (`api.exa.ai/search`) and normalizes results to `{ title, url, publishedDate,
highlights[] }`. The system prompt instructs the model to run several focused searches (one per
sub-question) rather than one broad query, then write a final markdown report with numbered
citations `[1]`, `[2]`, ... and a trailing "Sources" section.

**Typed tool parts**: `lib/ai/types.ts` defines `ResearchUIMessage` using `InferUITools` over the
`{ webSearch }` tool map, so the client gets fully typed `tool-webSearch` message parts (input,
state, output) without manual casting. `app/page.tsx` renders assistant messages by pulling
distinct slices out of the same `message.parts` array:
- `components/research/agent-steps.tsx` — live search steps (query, spinner/check, result count)
- `components/research/report.tsx` — concatenated `text` parts rendered as markdown
- `components/research/sources.tsx` — de-duplicated source badges collected from completed
  `tool-webSearch` output parts

All three components independently filter/narrow the same `parts` array by `part.type`, using the
`Extract<...>` pattern on `ResearchUIMessage["parts"][number]` — follow this pattern when adding
new tools or new rendering of tool state rather than introducing separate state.

Two additional standalone UI components round out the page: `components/research/
suggested-questions.tsx` (static example prompts shown pre-query, clicking one fills the query
form) and `components/theme-toggle.tsx` (light/dark toggle backed by a `localStorage`-persisted
class on `<html>`, read via `useSyncExternalStore`).

**UI kit**: `components/ui/*` are shadcn/ui primitives (style `base-nova`, base color `neutral`,
icon library `lucide-react`) configured via `components.json`; add new primitives with the shadcn
CLI rather than hand-rolling, and keep the `@/*` → repo-root import alias (`tsconfig.json`)
consistent with existing files.

## Repository

Hosted on GitHub at `github.com/riwajpokhrel/deep-research-agent`.

## Notes

This project runs on a pre-release/breaking-changes version of Next.js — see `AGENTS.md` for the
mandatory step of reading `node_modules/next/dist/docs/` before writing framework-adjacent code
(routing, data fetching, config, etc.).

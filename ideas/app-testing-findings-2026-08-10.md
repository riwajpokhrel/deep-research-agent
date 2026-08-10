# Deep Research Agent — Manual Test Report (2026-08-10)

Tested the app at `localhost:3001` with three queries covering different scenarios:

1. Technical comparison — "What are the main differences between the Rust borrow checker and Swift's ownership model?"
2. Time-sensitive/current events — "What are the latest developments in AI regulation in the EU as of 2026?"
3. Contested/ambiguous topic — "Is intermittent fasting actually effective for weight loss compared to regular calorie restriction?"

Inspected the DOM, browser console, and network tab throughout. The agent loop itself worked well: multi-angle search, clean streaming, relevant citations, no console errors or failed requests across all three runs.

## Bugs (worth fixing)

### 1. Markdown tables don't render — every report with a table shows raw pipe syntax

All three reports included a summary table, and every one rendered as literal text like:

```
| Feature | Rust Borrow Checker | Swift ARC / Ownership | | :--- | :--- | :--- | ...
```

instead of an actual HTML table.

**Cause:** `components/research/report.tsx:14` renders with plain `<ReactMarkdown>{text}</ReactMarkdown>` — no GFM plugin, so pipe-tables aren't parsed. `react-markdown` (v10.1.0, per `package.json`) doesn't support GFM tables out of the box.

**Fix:** `npm install remark-gfm` and pass `remarkPlugins={[remarkGfm]}` to `ReactMarkdown`.

Given the system prompt encourages structured reports, this will hit often.

### 2. Citation numbers can have gaps

On the intermittent-fasting query, the Sources list read `[1]`, `[3]`, `[5]` — `[2]` and `[4]` were silently absent from both the body text and the source list. It looks like the model considered 5 sources internally but only ended up citing 3 in the final text, and nothing renumbers or backfills the sequence. Reads as broken/missing citations to a user.

**Fix options:**
- Instruct the model (system prompt) to renumber contiguously before writing the final report.
- Post-process citation numbers client-side to close gaps.

## UX polish

### 3. No auto-scroll on submit

After clicking "Research" for a second/third query, the view stays wherever it was — you have to manually scroll down to see the new question's progress. A scroll-into-view on submit would help, especially since reports get long.

### 4. Sources shown twice, in different shapes

Each report ends with a numbered "Sources" link list (only cited ones) immediately followed by a separate badge grid of *all* sources found (cited or not), with truncated, sometimes near-duplicate titles (e.g., two badges reading "Comparing caloric restriction regimens for effectiv…" from what look like the same paper on different domains/formats). Consider merging these or clearly labeling the badge row as "Also found" vs. "Cited".

### 5. Search depth varies query-to-query

The Rust/Swift question ran 2 searches; the EU AI Act question ran only 1 despite being multi-faceted (enforcement, timeline, prohibitions, infrastructure). Not broken, but if consistently thorough multi-angle coverage is the goal, consider nudging the system prompt to more reliably decompose into 2-3 sub-questions.

## Priority

Items 1 and 2 are the two I'd prioritize — they visibly degrade report quality and are easy to reproduce (any report with a table, or any report where the model prunes cited sources at the end).

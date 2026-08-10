import type { ResearchUIMessage } from "@/lib/ai/types";
import { ArrowUpRight } from "lucide-react";
import type { ExaSearchResult } from "@/lib/exa/client";

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

type WebSearchPart = Extract<ResearchUIMessage["parts"][number], { type: "tool-webSearch" }>;

function isCompletedWebSearchPart(
  part: ResearchUIMessage["parts"][number]
): part is Extract<WebSearchPart, { state: "output-available" }> {
  return part.type === "tool-webSearch" && part.state === "output-available";
}

export function Sources({ parts }: { parts: ResearchUIMessage["parts"] }) {
  const seen = new Map<string, ExaSearchResult>();

  for (const part of parts) {
    if (!isCompletedWebSearchPart(part)) continue;
    for (const result of part.output) {
      if (!seen.has(result.url)) seen.set(result.url, result);
    }
  }

  const sources = Array.from(seen.values());
  if (sources.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <span className="eyebrow">Sources Consulted</span>
      <ol className="divide-y divide-border/70 rounded-md border border-border/70">
        {sources.map((source, index) => (
          <li key={source.url}>
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 px-3 py-2 text-sm transition-colors hover:bg-muted"
            >
              <span className="ledger-index w-5 shrink-0">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1 truncate">{source.title}</span>
              <span className="ledger-index hidden shrink-0 sm:inline">
                {hostname(source.url)}
              </span>
              <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

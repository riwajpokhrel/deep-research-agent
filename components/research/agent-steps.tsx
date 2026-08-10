import type { ResearchUIMessage } from "@/lib/ai/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, CheckCircle2 } from "lucide-react";

type WebSearchPart = Extract<ResearchUIMessage["parts"][number], { type: "tool-webSearch" }>;

function isWebSearchPart(part: ResearchUIMessage["parts"][number]): part is WebSearchPart {
  return part.type === "tool-webSearch";
}

export function AgentSteps({ parts }: { parts: ResearchUIMessage["parts"] }) {
  const searchSteps = parts.filter(isWebSearchPart);

  if (searchSteps.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <span className="eyebrow">Search Log</span>
      <ScrollArea className="max-h-56 w-full rounded-md border border-border/70">
        <ul className="divide-y divide-border/70">
          {searchSteps.map((step, index) => {
            const query = step.input?.query ?? "...";
            const done = step.state === "output-available";
            const resultCount = done ? step.output.length : 0;

            return (
              <li key={step.toolCallId} className="flex items-center gap-3 px-3 py-2 text-sm">
                <span className="ledger-index w-5 shrink-0">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1 truncate">{query}</span>
                {done ? (
                  <span className="ledger-index flex shrink-0 items-center gap-1.5">
                    {resultCount} src
                    <CheckCircle2 className="size-3.5 text-muted-foreground" />
                  </span>
                ) : (
                  <Loader2 className="size-3.5 shrink-0 animate-spin text-muted-foreground" />
                )}
              </li>
            );
          })}
        </ul>
      </ScrollArea>
    </div>
  );
}

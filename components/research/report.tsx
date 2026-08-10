import type { ResearchUIMessage } from "@/lib/ai/types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function Report({ parts }: { parts: ResearchUIMessage["parts"] }) {
  const text = parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("");

  if (!text) return null;

  return (
    <div
      className="prose prose-sm dark:prose-invert max-w-none
        prose-headings:font-heading prose-headings:font-semibold
        prose-a:text-primary prose-a:font-medium prose-a:no-underline hover:prose-a:underline
        prose-strong:text-foreground
        prose-code:font-mono prose-code:text-[0.85em]
        prose-blockquote:border-l-primary prose-blockquote:text-muted-foreground
        prose-hr:border-border"
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
    </div>
  );
}

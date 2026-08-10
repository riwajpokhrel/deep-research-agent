import type { InferUITools, UIDataTypes, UIMessage } from "ai";
import type { webSearch } from "@/lib/tools/web-search";

export type ResearchTools = { webSearch: typeof webSearch };
export type ResearchUIMessage = UIMessage<never, UIDataTypes, InferUITools<ResearchTools>>;

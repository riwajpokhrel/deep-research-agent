import { tool } from "ai";
import { z } from "zod";
import { exaSearch } from "@/lib/exa/client";

export const webSearch = tool({
  description:
    "Search the web for information relevant to a specific sub-question. " +
    "Call this multiple times with different, focused queries to research " +
    "different angles of the user's overall question before writing a final answer. " +
    "Returns titles, URLs, publish dates, and highlighted excerpts from each result.",
  inputSchema: z.object({
    query: z
      .string()
      .describe("A focused search query for one specific sub-question"),
    numResults: z
      .number()
      .int()
      .min(1)
      .max(10)
      .optional()
      .describe("Number of results to return (default 5)"),
  }),
  execute: async ({ query, numResults }) => {
    return exaSearch(query, numResults ?? 5);
  },
});

export interface ExaSearchResult {
  title: string;
  url: string;
  publishedDate: string | null;
  highlights: string[];
}

interface ExaRawResult {
  title: string | null;
  url: string;
  publishedDate?: string;
  highlights?: string[];
}

export async function exaSearch(
  query: string,
  numResults: number
): Promise<ExaSearchResult[]> {
  const apiKey = process.env.EXA_API_KEY;
  if (!apiKey) {
    throw new Error("EXA_API_KEY is not set");
  }

  const response = await fetch("https://api.exa.ai/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      query,
      numResults,
      type: "auto",
      contents: {
        highlights: true,
      },
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Exa search failed (${response.status}): ${text}`);
  }

  const data: { results: ExaRawResult[] } = await response.json();

  return data.results.map((result) => ({
    title: result.title ?? result.url,
    url: result.url,
    publishedDate: result.publishedDate ?? null,
    highlights: result.highlights ?? [],
  }));
}

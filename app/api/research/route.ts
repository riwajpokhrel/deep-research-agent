import { convertToModelMessages, stepCountIs, streamText, type UIMessage } from "ai";
import { researchModel } from "@/lib/ai/provider";
import { researchSystemPrompt } from "@/lib/ai/system-prompt";
import { webSearch } from "@/lib/tools/web-search";

export const maxDuration = 120;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: researchModel,
    system: researchSystemPrompt,
    messages: await convertToModelMessages(messages),
    tools: { webSearch },
    stopWhen: stepCountIs(8),
  });

  return result.toUIMessageStreamResponse();
}

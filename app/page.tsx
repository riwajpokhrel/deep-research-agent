"use client";

import { useEffect, useRef } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { QueryForm } from "@/components/research/query-form";
import { AgentSteps } from "@/components/research/agent-steps";
import { Report } from "@/components/research/report";
import { Sources } from "@/components/research/sources";
import { SuggestedQuestions } from "@/components/research/suggested-questions";
import { ThemeToggle } from "@/components/theme-toggle";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import type { ResearchUIMessage } from "@/lib/ai/types";

export default function Home() {
  const { messages, sendMessage, status } = useChat<ResearchUIMessage>({
    transport: new DefaultChatTransport({ api: "/api/research" }),
  });

  const isBusy = status === "submitted" || status === "streaming";

  const lastMessageRef = useRef<HTMLElement>(null);
  const prevMessageCount = useRef(0);

  useEffect(() => {
    if (messages.length > prevMessageCount.current) {
      lastMessageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    prevMessageCount.current = messages.length;
  }, [messages.length]);

  return (
    <div className="flex min-h-screen flex-col items-center bg-background px-4 py-16">
      <div className="flex w-full max-w-2xl flex-col gap-10">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-3">
            <span className="eyebrow">Research Ledger</span>
            <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance">
              Deep Research
            </h1>
            <p className="max-w-md text-sm text-muted-foreground">
              Ask a question. The agent searches the live web from multiple angles and
              files a cited report, entry by entry.
            </p>
          </div>
          <ThemeToggle />
        </div>

        <QueryForm onSubmit={(query) => sendMessage({ text: query })} disabled={isBusy} />

        {messages.length === 0 && (
          <SuggestedQuestions onSelect={(question) => sendMessage({ text: question })} />
        )}

        <div className="flex flex-col gap-8">
          {messages.map((message, index) => {
            const ref = index === messages.length - 1 ? lastMessageRef : undefined;

            if (message.role === "user") {
              const entryNumber =
                messages.slice(0, index + 1).filter((m) => m.role === "user").length;
              const text = message.parts
                .filter((part) => part.type === "text")
                .map((part) => part.text)
                .join("");
              return (
                <div
                  key={message.id}
                  ref={ref as React.RefObject<HTMLDivElement> | undefined}
                  className="ledger-entry flex flex-col gap-1"
                >
                  <span className="ledger-index">
                    Entry {String(entryNumber).padStart(2, "0")}
                  </span>
                  <p className="font-heading text-xl font-medium text-balance">{text}</p>
                </div>
              );
            }

            return (
              <Card
                key={message.id}
                ref={ref as React.RefObject<HTMLDivElement> | undefined}
                className="ledger-entry rounded-md ring-0"
              >
                <CardContent className="flex flex-col gap-5">
                  <AgentSteps parts={message.parts} />
                  <Report parts={message.parts} />
                  <Separator />
                  <Sources parts={message.parts} />
                </CardContent>
              </Card>
            );
          })}

          {status === "submitted" && (
            <Card className="ledger-entry rounded-md ring-0">
              <CardContent className="flex flex-col gap-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

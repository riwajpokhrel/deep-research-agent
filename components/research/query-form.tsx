"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Search } from "lucide-react";

interface QueryFormProps {
  onSubmit: (query: string) => void;
  disabled: boolean;
}

export function QueryForm({ onSubmit, disabled }: QueryFormProps) {
  const [query, setQuery] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setQuery("");
  }

  return (
    <form onSubmit={handleSubmit} className="ledger-entry flex w-full flex-col gap-3">
      <Textarea
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="What do you want researched?"
        rows={3}
        disabled={disabled}
        className="rounded-md bg-card font-heading text-lg placeholder:font-sans placeholder:text-base"
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
          }
        }}
      />
      <Button type="submit" disabled={disabled || !query.trim()} className="self-end rounded-md">
        <Search className="size-4" />
        {disabled ? "Researching…" : "Research"}
      </Button>
    </form>
  );
}

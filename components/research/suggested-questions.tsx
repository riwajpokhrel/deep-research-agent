import { Button } from "@/components/ui/button";

const SUGGESTED_QUESTIONS = [
  "What are the latest breakthroughs in nuclear fusion energy?",
  "How does the EU AI Act affect companies building AI products?",
  "What does current research say about intermittent fasting for weight loss?",
  "What are the strongest arguments for and against universal basic income?",
];

export function SuggestedQuestions({ onSelect }: { onSelect: (question: string) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="eyebrow">Try Asking</span>
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((question) => (
          <Button
            key={question}
            type="button"
            variant="outline"
            size="sm"
            className="h-auto rounded-md whitespace-normal text-left"
            onClick={() => onSelect(question)}
          >
            {question}
          </Button>
        ))}
      </div>
    </div>
  );
}

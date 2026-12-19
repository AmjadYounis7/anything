import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui";
import { FormError } from "@/features/auth/components/FormError";

type CommentFormProps = {
  cursorLine: number;
  onAdd: (lineNumber: number, text: string) => Promise<void>;
};

const INPUT =
  "rounded-control border-line-strong bg-canvas focus:border-primary border px-3 focus:outline-none";

// The line follows your cursor in the editor. You can also type a number.
export function CommentForm({ cursorLine, onAdd }: CommentFormProps) {
  const [line, setLine] = useState(cursorLine);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => setLine(cursorLine), [cursorLine]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return setError("Write a comment first.");
    if (line < 1) return setError("Line number must be 1 or more.");

    setIsSaving(true);
    setError("");
    try {
      await onAdd(line, text.trim());
      setText("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <label htmlFor="comment-line" className="text-sm font-semibold">
          Line
        </label>
        <input
          id="comment-line"
          type="number"
          min={1}
          value={line}
          onChange={(event) => setLine(Number(event.target.value))}
          className={`${INPUT} h-9 w-20`}
        />
      </div>
      <textarea
        rows={2}
        value={text}
        maxLength={2000}
        aria-label="Comment"
        placeholder="What should change on this line?"
        onChange={(event) => setText(event.target.value)}
        className={`${INPUT} py-2`}
      />
      <FormError message={error} />
      <Button type="submit" size="sm" loading={isSaving} className="self-end">
        Add comment
      </Button>
    </form>
  );
}

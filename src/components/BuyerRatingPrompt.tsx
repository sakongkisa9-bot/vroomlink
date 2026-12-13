import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { submitPublicCustomerRating } from "@/lib/catalog.functions";

export function BuyerRatingPrompt({
  yardSlug,
  buyerName,
}: {
  yardSlug: string;
  buyerName: string;
}) {
  const submitRating = useServerFn(submitPublicCustomerRating);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [skipped, setSkipped] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await submitRating({
        data: {
          yardSlug,
          name: buyerName,
          rating,
          comment: comment.trim(),
        },
      });
      setSubmitted(true);
      toast.success("Thank you for your rating.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not save your rating.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (submitted) {
    return (
      <p className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
        Thank you — your verified buyer rating has been added.
      </p>
    );
  }
  if (skipped) return null;

  return (
    <form
      onSubmit={(event) => void submit(event)}
      className="rounded-xl border border-slate-200 bg-slate-50 p-4"
    >
      <p className="font-semibold">How was your experience?</p>
      <p className="mt-1 text-xs text-slate-500">
        Optional — choose a star rating and leave a comment.
      </p>
      <div className="mt-3 flex gap-1" aria-label="Star rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            aria-label={`${star} star${star === 1 ? "" : "s"}`}
            className={`text-2xl ${star <= rating ? "text-amber-400" : "text-slate-300"}`}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        maxLength={500}
        rows={3}
        placeholder="Optional comment"
        className="mt-3 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
      />
      <div className="mt-3 flex gap-2">
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Saving…" : "Submit Rating"}
        </button>
        <button
          type="button"
          onClick={() => setSkipped(true)}
          className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600"
        >
          Skip
        </button>
      </div>
    </form>
  );
}

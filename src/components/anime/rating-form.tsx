"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const SCORES = Array.from({ length: 10 }, (_, index) => index + 1);

export function RatingForm({
  animeId,
  initialScore,
  loginHref,
}: {
  animeId: string;
  initialScore: number | null;
  loginHref: string;
}) {
  const router = useRouter();
  const selectId = useId();
  const [savedScore, setSavedScore] = useState(initialScore);
  const [score, setScore] = useState(initialScore?.toString() ?? "");
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; error: boolean }>();

  async function changeRating(remove = false) {
    setPending(true);
    setFeedback(undefined);
    try {
      const response = remove
        ? await fetch(`/api/user/rating?animeId=${encodeURIComponent(animeId)}`, { method: "DELETE" })
        : await fetch("/api/user/rating", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ animeId, score: Number(score) }),
          });
      if (response.status === 401) {
        router.push(loginHref);
        return;
      }
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setFeedback({ message: result?.error ?? "Could not update your rating.", error: true });
        return;
      }
      setSavedScore(remove ? null : Number(score));
      if (remove) setScore("");
      setFeedback({ message: remove ? "Rating removed." : "Rating saved.", error: false });
      router.refresh();
    } catch {
      setFeedback({ message: "Could not update your rating. Try again.", error: true });
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      className="mt-4 border-t border-line pt-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!pending && score && Number(score) !== savedScore) void changeRating();
      }}
    >
      <label htmlFor={selectId} className="text-sm font-medium text-paper">Your rating</label>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <select
          id={selectId}
          className="min-h-10 rounded border border-line-2 bg-ink px-3 text-sm text-paper"
          value={score}
          onChange={(event) => setScore(event.target.value)}
          disabled={pending}
        >
          <option value="">Choose a score</option>
          {SCORES.map((value) => <option key={value} value={value}>{value} / 10</option>)}
        </select>
        <Button type="submit" size="sm" disabled={pending || !score || Number(score) === savedScore}>
          Save rating
        </Button>
        {savedScore !== null && (
          <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={() => void changeRating(true)}>
            Remove rating
          </Button>
        )}
      </div>
      {feedback && (
        <p role={feedback.error ? "alert" : "status"} className={`mt-2 text-xs ${feedback.error ? "text-danger" : "text-ok"}`}>
          {feedback.message}
        </p>
      )}
    </form>
  );
}

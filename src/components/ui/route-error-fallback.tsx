"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export interface RouteErrorProps {
  error: Error & { digest?: string };
  reset?: () => void;
  retry?: () => void;
}

/** Prefer Next.js `retry` (router refresh + reset) and fall back to `reset`. */
export function resolveErrorRetry({
  retry,
  reset,
}: Pick<RouteErrorProps, "retry" | "reset">): () => void {
  return retry ?? reset ?? (() => {});
}

export interface RouteErrorFallbackProps extends RouteErrorProps {
  title: string;
  description: string;
  fallbackHref: string;
  fallbackLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}

/** Shared accessible error boundary fallback with retry action and safe navigation links. */
export function RouteErrorFallback({
  error,
  reset,
  retry,
  title,
  description,
  fallbackHref,
  fallbackLabel,
  secondaryHref,
  secondaryLabel,
}: RouteErrorFallbackProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const handleRetry = resolveErrorRetry({ retry, reset });

  return (
    <div
      role="alert"
      className="flex min-h-[55vh] flex-col items-center justify-center gap-4 px-6 py-12 text-center"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-danger/40 bg-danger/10 text-danger">
        <AlertTriangle className="h-5 w-5" aria-hidden />
      </div>
      <h1 className="font-display text-lg text-paper sm:text-xl">{title}</h1>
      <p className="max-w-md text-sm text-muted">{description}</p>
      {error.digest ? (
        <p className="font-mono text-[11px] text-faint">digest: {error.digest}</p>
      ) : null}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleRetry}
          className="inline-flex items-center gap-2 rounded bg-crimson-500 px-4 py-2 font-display text-xs uppercase tracking-[0.2em] text-paper transition-colors hover:bg-crimson-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-400"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden />
          Try Again
        </button>
        <Link
          href={fallbackHref}
          className="inline-flex items-center gap-2 rounded border border-line-2 px-4 py-2 font-display text-xs uppercase tracking-[0.2em] text-muted transition-colors hover:border-crimson-500 hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-400"
        >
          {fallbackLabel}
        </Link>
        {secondaryHref && secondaryLabel ? (
          <Link
            href={secondaryHref}
            className="inline-flex items-center gap-2 rounded border border-line px-4 py-2 font-display text-xs uppercase tracking-[0.2em] text-faint transition-colors hover:border-line-2 hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-400"
          >
            {secondaryLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}

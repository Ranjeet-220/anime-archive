"use client";

import {
  RouteErrorFallback,
  type RouteErrorProps,
} from "@/components/ui/route-error-fallback";

export default function AdminError(props: RouteErrorProps) {
  return (
    <RouteErrorFallback
      {...props}
      title="Admin workspace error"
      description="An unexpected error interrupted this admin view. Your saved records were not modified — try again, or return to a safe section."
      fallbackHref="/admin"
      fallbackLabel="Admin dashboard"
      secondaryHref="/"
      secondaryLabel="Back to archive"
    />
  );
}

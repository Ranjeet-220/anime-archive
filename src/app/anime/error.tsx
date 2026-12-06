"use client";

import {
  RouteErrorFallback,
  type RouteErrorProps,
} from "@/components/ui/route-error-fallback";

export default function AnimeCatalogError(props: RouteErrorProps) {
  return (
    <RouteErrorFallback
      {...props}
      title="Could not load the anime catalog"
      description="Something interrupted loading the catalog results. This is usually temporary — try again, clear your active filters, or return to the homepage."
      fallbackHref="/anime"
      fallbackLabel="Reset filters"
      secondaryHref="/"
      secondaryLabel="Homepage"
    />
  );
}

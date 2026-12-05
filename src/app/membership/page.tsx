import type { Metadata } from "next";
import { MembershipPageClient } from "@/components/membership/membership-page-client";
import { canonicalAlternates } from "@/lib/canonical";

export const metadata: Metadata = {
  title: "VIP Pass & Membership",
  description: "Explore anime history, collect exhibit stamps, and build your own virtual gallery.",
  alternates: canonicalAlternates("/membership"),
};

export default function MembershipPage() {
  return <MembershipPageClient />;
}

import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "../components/layout/ComingSoon";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Cart | Jamos Chicken Hub" },
      { name: "description", content: "Review your chicken, weights and totals before checkout." },
      { property: "og:title", content: "Your Cart | Jamos Chicken Hub" },
      { property: "og:description", content: "Review your chicken, weights and totals before checkout." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <PageShell title="Your Cart" intro="Review your chicken, weights and totals before checkout." phase="Phase 3" />,
});

import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "../components/layout/ComingSoon";

export const Route = createFileRoute("/bulk-orders")({
  head: () => ({
    meta: [
      { title: "Bulk Orders | Jamos Chicken Hub" },
      { name: "description", content: "Supply for restaurants, schools, events and businesses." },
      { property: "og:title", content: "Bulk Orders | Jamos Chicken Hub" },
      { property: "og:description", content: "Supply for restaurants, schools, events and businesses." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <PageShell title="Bulk Orders" intro="Supply for restaurants, schools, events and businesses." phase="Phase 4" />,
});

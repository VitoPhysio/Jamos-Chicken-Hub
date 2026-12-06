import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "../components/layout/ComingSoon";

export const Route = createFileRoute("/kitchen")({
  head: () => ({
    meta: [
      { title: "JAMOS Kitchen | Jamos Chicken Hub" },
      { name: "description", content: "Practical recipes and cooking guidance linked to our chicken products." },
      { property: "og:title", content: "JAMOS Kitchen | Jamos Chicken Hub" },
      { property: "og:description", content: "Practical recipes and cooking guidance linked to our chicken products." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <PageShell title="JAMOS Kitchen" intro="Practical recipes and cooking guidance linked to our chicken products." phase="Phase 4" />,
});

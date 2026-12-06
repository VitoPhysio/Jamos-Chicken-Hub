import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "../components/layout/ComingSoon";

export const Route = createFileRoute("/kits")({
  head: () => ({
    meta: [
      { title: "Chicken Kits | Jamos Chicken Hub" },
      { name: "description", content: "Ready-to-cook JAMOS Chicken Kits are coming soon." },
      { property: "og:title", content: "Chicken Kits | Jamos Chicken Hub" },
      { property: "og:description", content: "Ready-to-cook JAMOS Chicken Kits are coming soon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <PageShell title="Chicken Kits" intro="Ready-to-cook JAMOS Chicken Kits are coming soon." phase="a later phase" />,
});

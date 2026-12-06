import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "../components/layout/ComingSoon";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop Chicken | Jamos Chicken Hub" },
      { name: "description", content: "Broiler, local chicken and edible parts, sold by weight, whole unit or package." },
      { property: "og:title", content: "Shop Chicken | Jamos Chicken Hub" },
      { property: "og:description", content: "Broiler, local chicken and edible parts, sold by weight, whole unit or package." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <PageShell title="Shop Chicken" intro="Broiler, local chicken and edible parts, sold by weight, whole unit or package." phase="Phase 2" />,
});

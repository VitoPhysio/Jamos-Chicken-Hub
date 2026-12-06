import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "../components/layout/ComingSoon";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us | Jamos Chicken Hub" },
      { name: "description", content: "JAMOS Chicken Hub sources, prepares and packages quality chicken in Nabusugwe." },
      { property: "og:title", content: "About Us | Jamos Chicken Hub" },
      { property: "og:description", content: "JAMOS Chicken Hub sources, prepares and packages quality chicken in Nabusugwe." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <PageShell title="About Us" intro="JAMOS Chicken Hub sources, prepares and packages quality chicken in Nabusugwe." phase="Phase 4" />,
});

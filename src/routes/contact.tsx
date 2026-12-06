import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "../components/layout/ComingSoon";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact | Jamos Chicken Hub" },
      { name: "description", content: "Reach JAMOS Chicken Hub for orders, questions and collection arrangements." },
      { property: "og:title", content: "Contact | Jamos Chicken Hub" },
      { property: "og:description", content: "Reach JAMOS Chicken Hub for orders, questions and collection arrangements." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <PageShell title="Contact" intro="Reach JAMOS Chicken Hub for orders, questions and collection arrangements." phase="Phase 4" />,
});

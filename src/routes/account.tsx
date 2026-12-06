import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "../components/layout/ComingSoon";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "My Account | Jamos Chicken Hub" },
      { name: "description", content: "Sign in to track orders and save your details." },
      { property: "og:title", content: "My Account | Jamos Chicken Hub" },
      { property: "og:description", content: "Sign in to track orders and save your details." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <PageShell title="My Account" intro="Sign in to track orders and save your details." phase="Phase 3" />,
});

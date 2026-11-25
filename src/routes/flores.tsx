import { createFileRoute } from "@tanstack/react-router";
import { Page, EmptyState } from "@/components/ltk/Page";
import { LilySimple } from "@/components/ltk/ornaments";

export const Route = createFileRoute("/flores")({
  head: () => ({
    meta: [
      { title: "Flores — LTK Tattoo Studio" },
      { name: "description", content: "Acompanhe suas indicações: 10 flores valem uma tatuagem." },
      { property: "og:title", content: "Flores — LTK Tattoo Studio" },
      { property: "og:description", content: "Acompanhe suas indicações: 10 flores valem uma tatuagem." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <Page title="Flores">
      <EmptyState icon={<LilySimple className="size-12" />} title="Suas flores aparecem aqui" text="Indique amigas com seu código. A cada 10 indicações validadas, uma tatuagem é sua." />
    </Page>
  ),
});

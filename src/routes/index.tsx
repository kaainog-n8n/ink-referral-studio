import { createFileRoute } from "@tanstack/react-router";
import { Page, EmptyState } from "@/components/ltk/Page";
import { Lily } from "@/components/ltk/ornaments";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Início — LTK Tattoo Studio" },
      { name: "description", content: "Portfólio, indicações e agendamentos do LTK Tattoo Studio." },
      { property: "og:title", content: "Início — LTK Tattoo Studio" },
      { property: "og:description", content: "Portfólio, indicações e agendamentos do LTK Tattoo Studio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <Page title="Início">
      <EmptyState icon={<Lily className="size-12" />} title="Em breve, o portfólio" text="As fotos do estúdio aparecem aqui assim que forem publicadas." />
    </Page>
  ),
});

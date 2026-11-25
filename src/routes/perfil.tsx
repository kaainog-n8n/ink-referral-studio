import { createFileRoute } from "@tanstack/react-router";
import { Page, EmptyState } from "@/components/ltk/Page";
import { Moon } from "@/components/ltk/ornaments";

export const Route = createFileRoute("/perfil")({
  head: () => ({
    meta: [
      { title: "Perfil — LTK Tattoo Studio" },
      { name: "description", content: "Seus dados, agendamentos e código de indicação." },
      { property: "og:title", content: "Perfil — LTK Tattoo Studio" },
      { property: "og:description", content: "Seus dados, agendamentos e código de indicação." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <Page title="Perfil">
      <EmptyState icon={<Moon className="size-12" />} title="Entre para ver seu perfil" text="Seus dados e agendamentos aparecem aqui depois do login." />
    </Page>
  ),
});

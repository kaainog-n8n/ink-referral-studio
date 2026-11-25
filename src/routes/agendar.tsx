import { createFileRoute } from "@tanstack/react-router";
import { Page, EmptyState } from "@/components/ltk/Page";
import { Moon } from "@/components/ltk/ornaments";

export const Route = createFileRoute("/agendar")({
  head: () => ({
    meta: [
      { title: "Agendar — LTK Tattoo Studio" },
      { name: "description", content: "Escolha o tipo de tatuagem, conte sua ideia e reserve dia e horário." },
      { property: "og:title", content: "Agendar — LTK Tattoo Studio" },
      { property: "og:description", content: "Escolha o tipo de tatuagem, conte sua ideia e reserve dia e horário." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <Page title="Agendar">
      <EmptyState icon={<Moon className="size-12" />} title="Agendamento em breve" text="Aqui você vai contar sua ideia e escolher dia e horário." />
    </Page>
  ),
});

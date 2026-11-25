import { createFileRoute } from "@tanstack/react-router";
import { Page, EmptyState } from "@/components/ltk/Page";
import { Star4 } from "@/components/ltk/ornaments";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Painel — LTK Tattoo Studio" },
      { name: "description", content: "Painel da tatuadora: agenda, indicações, clientes e pagamentos." },
      { property: "og:title", content: "Painel — LTK Tattoo Studio" },
      { property: "og:description", content: "Painel da tatuadora: agenda, indicações, clientes e pagamentos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <Page title="Painel">
      <EmptyState icon={<Star4 className="size-12" />} title="Acesso restrito" text="Esta área é exclusiva da tatuadora. O acesso será liberado após o login." />
    </Page>
  ),
});

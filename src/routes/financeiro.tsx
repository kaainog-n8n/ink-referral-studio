import { createFileRoute } from "@tanstack/react-router";
import { Page, EmptyState } from "@/components/ltk/Page";
import { Star4 } from "@/components/ltk/ornaments";

export const Route = createFileRoute("/financeiro")({
  head: () => ({
    meta: [
      { title: "Financeiro — LTK Tattoo Studio" },
      { name: "description", content: "Sinais, parcelas e pagamentos das suas sessões." },
      { property: "og:title", content: "Financeiro — LTK Tattoo Studio" },
      { property: "og:description", content: "Sinais, parcelas e pagamentos das suas sessões." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <Page title="Financeiro">
      <EmptyState icon={<Star4 className="size-12" />} title="Nenhum pagamento ainda" text="Seus sinais e parcelas aparecem aqui." />
    </Page>
  ),
});

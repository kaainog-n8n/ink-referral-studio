import { createFileRoute } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import logo from "@/assets/ltk-logo.png.asset.json";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Entrar — LTK Tattoo Studio" },
      { name: "description", content: "Entre com Google para acompanhar suas flores e agendar sua tatuagem." },
      { property: "og:title", content: "Entrar — LTK Tattoo Studio" },
      { property: "og:description", content: "Entre com Google para acompanhar suas flores e agendar sua tatuagem." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

function Login() {
  const reduce = useReducedMotion();
  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-md flex-col items-center justify-center px-6 py-8 text-center">
      <motion.img
        src={logo.url}
        alt="LTK Tattoo Studio"
        className="w-56 max-h-[40dvh] object-contain mix-blend-multiply"
        initial={reduce ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      />
      <h1 className="mt-4 text-3xl text-foreground">Bem-vinda ao estúdio</h1>
      <p className="mt-2 text-sm text-muted-foreground">Acompanhe suas flores, agende sessões e veja seus pagamentos.</p>
      <Button size="lg" className="tap mt-8 w-full rounded-full bg-ink text-ink-foreground hover:bg-ink/90" disabled>
        Entrar com Google
      </Button>
      <p className="mt-3 text-xs text-muted-foreground">O login será ativado na próxima etapa.</p>
    </main>
  );
}

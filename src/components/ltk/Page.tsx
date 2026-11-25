import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Star4 } from "./ornaments";

export function Page({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.main
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="mx-auto min-h-screen max-w-md px-5 pb-28 pt-6"
    >
      <header className="mb-6 flex items-center justify-between">
        <div>
          <p className="tracking-studio text-xs text-muted-foreground">LTK Tattoo Studio</p>
          <h1 className="mt-1 text-3xl text-foreground">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        <Star4 className="size-4 text-foreground" />
      </header>
      {children}
    </motion.main>
  );
}

export function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-border bg-card px-6 py-10 text-center shadow-soft">
      <div className="text-foreground">{icon}</div>
      <h2 className="mt-4 text-xl text-foreground">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

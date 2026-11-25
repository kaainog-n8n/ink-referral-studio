import { Link } from "@tanstack/react-router";
import { Home, CalendarDays, Wallet, User } from "lucide-react";
import { LilySimple } from "./ornaments";

const tabs = [
  { to: "/", label: "Início", Icon: Home },
  { to: "/flores", label: "Flores", Icon: LilySimple },
  { to: "/agendar", label: "Agendar", Icon: CalendarDays },
  { to: "/financeiro", label: "Financeiro", Icon: Wallet },
  { to: "/perfil", label: "Perfil", Icon: User },
] as const;

export function BottomNav() {
  return (
    <nav aria-label="Navegação principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {tabs.map(({ to, label, Icon }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="tap flex flex-col items-center justify-center gap-1 py-2 text-xs text-muted-foreground transition-colors data-[status=active]:text-foreground"
            >
              {({ isActive }) => (
                <>
                  <Icon className={`size-6 ${isActive ? "text-primary" : ""}`} />
                  <span className={isActive ? "font-semibold" : ""}>{label}</span>
                </>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

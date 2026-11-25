type P = { className?: string; title?: string };
const a11y = (title?: string) =>
  title ? { role: "img" as const, "aria-label": title } : { "aria-hidden": true as const };

export function Star4({ className, title }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...a11y(title)}>
      <path d="M12 0 C12.6 8 16 11.4 24 12 C16 12.6 12.6 16 12 24 C11.4 16 8 12.6 0 12 C8 11.4 11.4 8 12 0Z" fill="currentColor" />
    </svg>
  );
}

export function Moon({ className, title }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...a11y(title)}>
      <path d="M5 6a8 8 0 1 0 14 0a6.5 6.5 0 1 1 -14 0Z" fill="currentColor" />
    </svg>
  );
}

export function DottedArc({ className }: P) {
  return (
    <svg viewBox="0 0 200 100" className={className} aria-hidden fill="none">
      <path d="M10 100 A90 90 0 0 1 190 100" stroke="currentColor" strokeWidth="2" strokeDasharray="0.1 7" strokeLinecap="round" />
    </svg>
  );
}

export function Orbit({ className }: P) {
  return (
    <svg viewBox="0 0 300 120" className={className} aria-hidden fill="none">
      <ellipse cx="150" cy="60" rx="145" ry="38" transform="rotate(-14 150 60)" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/** Lírio fine line com hachuras e pontilhado. */
export function Lily({ className, title }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} {...a11y(title)} fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M32 44 C26 30 27 16 32 6 C37 16 38 30 32 44Z" />
      <path d="M32 44 C22 40 10 40 3 32 C14 28 26 32 32 44Z" />
      <path d="M32 44 C42 40 54 40 61 32 C50 28 38 32 32 44Z" />
      <path d="M32 44 C25 46 16 54 14 61 C23 58 29 52 32 44Z" />
      <path d="M32 44 C39 46 48 54 50 61 C41 58 35 52 32 44Z" />
      <path d="M32 12 L32 38 M29 20 L31 34 M35 20 L33 34" strokeWidth="0.6" />
      <path d="M10 33 L26 38 M54 33 L38 38" strokeWidth="0.6" />
      <path d="M32 44 L27 26 M32 44 L37 26 M32 44 L32 24" />
      <circle cx="27" cy="25" r="1.2" fill="currentColor" />
      <circle cx="37" cy="25" r="1.2" fill="currentColor" />
      <circle cx="32" cy="23" r="1.2" fill="currentColor" />
    </svg>
  );
}

/** Lírio simplificado para ícones pequenos. */
export function LilySimple({ className, title }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...a11y(title)} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M12 17 C9.5 12 10 6 12 2 C14 6 14.5 12 12 17Z" />
      <path d="M12 17 C8 15 4 15 1.5 12 C6 10.5 10 12 12 17Z" />
      <path d="M12 17 C16 15 20 15 22.5 12 C18 10.5 14 12 12 17Z" />
      <path d="M12 17 L12 22" />
    </svg>
  );
}

export function StarDivider({ className }: P) {
  return (
    <div className={`flex items-center gap-3 text-foreground ${className ?? ""}`} aria-hidden>
      <span className="h-px flex-1 bg-foreground/40" />
      <Star4 className="size-3" />
      <span className="h-px flex-1 bg-foreground/40" />
    </div>
  );
}

import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";

type SkilloraLogoProps = {
  className?: string;
  compact?: boolean;
};

export function SkilloraLogo({ className, compact = false }: SkilloraLogoProps) {
  return (
    <Link to="/" className={cn("inline-flex items-center gap-3 text-foreground", className)} aria-label="Skillora home">
      <svg aria-hidden="true" className="size-10 shrink-0 text-primary" viewBox="0 0 48 48" fill="none">
        <circle cx="10" cy="12" r="5" fill="currentColor" />
        <circle cx="37" cy="10" r="5" fill="currentColor" />
        <circle cx="38" cy="36" r="5" fill="currentColor" />
        <circle cx="11" cy="36" r="5" fill="currentColor" />
        <path d="M14 13.5 32 11.5M38 15v16M33 36H16M10 31V17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M30.5 19.5c-1.8-2-4.1-3-6.8-3-3.2 0-5.4 1.5-5.4 3.8 0 2.2 1.9 3 5.6 3.8 3.4.8 5.5 1.8 5.5 4.4 0 2.7-2.4 4.5-5.9 4.5-3 0-5.5-1.1-7.2-3.4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {!compact && <span className="text-xl font-bold tracking-normal">Skillora</span>}
    </Link>
  );
}
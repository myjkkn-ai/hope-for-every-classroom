import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";

import { SkilloraLogo } from "@/components/skillora-logo";
import { Button } from "@/components/ui/button";

const navigation = [
  { to: "/services", label: "Find services" },
  { to: "/reviews", label: "Customer reviews" },
  { to: "/feedback", label: "App feedback" },
  { to: "/bookings", label: "My bookings" },
  { to: "/become-provider", label: "For professionals" },
  { to: "/dashboard", label: "My workspace" },
] as const;

export function SkilloraHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="border-b border-border bg-background/95">
      <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
        <SkilloraLogo />
        <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground lg:flex" aria-label="Main navigation">
          {navigation.map((item) => item.to === "/services" ? <Link key={item.to} to={item.to} search={{ q: "" }} className="transition-colors hover:text-foreground">{item.label}</Link> : <Link key={item.to} to={item.to} className="transition-colors hover:text-foreground">{item.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Button asChild variant="quiet" size="sm"><Link to="/auth">Sign in</Link></Button>
          <Button asChild size="sm"><Link to="/become-provider">Join as a professional</Link></Button>
        </div>
        <Button variant="quiet" size="icon" className="lg:hidden" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((current) => !current)}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
      </div>
      {open && <nav className="border-t border-border px-5 py-4 lg:hidden" aria-label="Mobile navigation">
        <div className="mx-auto grid max-w-7xl gap-1">
          {navigation.map((item) => item.to === "/services" ? <Link key={item.to} to={item.to} search={{ q: "" }} onClick={() => setOpen(false)} className="rounded-md px-3 py-3 text-sm font-semibold text-foreground hover:bg-accent">{item.label}</Link> : <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="rounded-md px-3 py-3 text-sm font-semibold text-foreground hover:bg-accent">{item.label}</Link>)}
          <Link to="/auth" onClick={() => setOpen(false)} className="rounded-md px-3 py-3 text-sm font-semibold text-primary hover:bg-accent">Sign in</Link>
        </div>
      </nav>}
    </header>
  );
}
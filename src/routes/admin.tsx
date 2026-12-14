import { Link, createFileRoute } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";

import { SkilloraLogo } from "@/components/skillora-logo";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Skillora Administration" },
      { name: "description", content: "Secure Skillora administration for marketplace verification and safety." },
      { property: "og:title", content: "Skillora Administration" },
      { property: "og:description", content: "Secure Skillora administration for marketplace verification and safety." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  return <main className="flex min-h-screen items-center justify-center bg-background px-5"><div className="w-full max-w-lg border border-border bg-card p-7 text-center"><SkilloraLogo className="justify-center" /><span className="mx-auto mt-10 grid size-12 place-items-center rounded-full bg-accent text-primary"><ShieldCheck className="size-6" /></span><p className="mt-6 text-sm font-semibold text-primary">ADMINISTRATION</p><h1 className="mt-2 text-2xl font-bold text-foreground">A secure operations workspace is being prepared.</h1><p className="mt-4 leading-7 text-muted-foreground">Professional verification, reports, bookings, payments, and safety tools will be available only to authorised Skillora administrators.</p><Button asChild className="mt-8"><Link to="/">Return to Skillora</Link></Button></div></main>;
}
import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { MessageSquareText, ShieldCheck, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";

import { SkilloraHeader } from "@/components/skillora-header";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { getAdminFeedback } from "@/lib/feedback.functions";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Skillora Administration" },
      {
        name: "description",
        content: "Secure Skillora administration for marketplace verification and safety.",
      },
      { property: "og:title", content: "Skillora Administration" },
      {
        property: "og:description",
        content: "Secure Skillora administration for marketplace verification and safety.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  const loadFeedback = useServerFn(getAdminFeedback);
  const feedback = useQuery({
    queryKey: ["skillora-admin-feedback"],
    queryFn: () => loadFeedback(),
    enabled: hasSession === true,
    retry: false,
  });

  useEffect(() => {
    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();
      setHasSession(data.session !== null);
    };
    void loadSession().catch(() => setHasSession(false));
  }, []);

  return (
    <main className="min-h-screen bg-background">
      <SkilloraHeader />
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary">
            <ShieldCheck className="size-4" /> ADMINISTRATION
          </p>
          <h1 className="mt-3 text-4xl font-bold text-foreground">User feedback</h1>
          <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
            Review the overall app feedback submitted by Skillora users. Only authorised
            administrators can see these responses.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        {hasSession === null ? (
          <p className="text-sm text-muted-foreground">Checking secure access…</p>
        ) : null}
        {hasSession === false ? (
          <div className="max-w-xl border border-border bg-card p-7">
            <h2 className="text-xl font-bold text-foreground">Sign in to view feedback</h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              Use the Google account with your Skillora administrator access.
            </p>
            <Button asChild className="mt-6">
              <Link to="/auth">Sign in</Link>
            </Button>
          </div>
        ) : null}
        {feedback.isLoading ? (
          <p className="text-sm text-muted-foreground">Loading submitted feedback…</p>
        ) : null}
        {feedback.isError ? (
          <div className="max-w-xl border border-destructive/20 bg-destructive/10 p-5">
            <h2 className="font-bold text-destructive">Feedback is private</h2>
            <p className="mt-2 text-sm leading-6 text-destructive">{feedback.error.message}</p>
          </div>
        ) : null}
        {feedback.data ? (
          <div className="space-y-4">
            {feedback.data.length > 0 ? (
              feedback.data.map((item) => (
                <article key={item.id} className="border border-border bg-card p-6">
                  <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_14rem]">
                    <div className="min-w-0">
                      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                        <div>
                          <p className="flex items-center gap-1 text-sm font-bold text-primary">
                            <Star className="size-4 fill-primary" /> {item.rating}/5
                          </p>
                          <p className="mt-4 whitespace-pre-wrap leading-7 text-foreground">
                            {item.comment || "No written comment was provided."}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm text-muted-foreground">
                          {new Intl.DateTimeFormat("en", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          }).format(new Date(item.createdAt))}
                        </p>
                      </div>
                    </div>
                    {item.photoUrl ? (
                      <img
                        src={item.photoUrl}
                        alt="Shared with app feedback"
                        loading="lazy"
                        width={320}
                        height={213}
                        className="aspect-[3/2] w-full border border-border object-cover"
                      />
                    ) : null}
                  </div>
                </article>
              ))
            ) : (
              <div className="border border-dashed border-border bg-card p-8 text-center">
                <MessageSquareText className="mx-auto size-7 text-primary" />
                <h2 className="mt-4 font-bold text-foreground">No app feedback yet</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  New feedback submitted from the app feedback page will appear here.
                </p>
              </div>
            )}
          </div>
        ) : null}
      </section>
    </main>
  );
}

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { MessageSquareText, ShieldCheck, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";

import { SkilloraHeader } from "@/components/skillora-header";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { getAdminFeedback } from "@/lib/feedback.functions";
import {
  getProviderVerificationQueue,
  updateProviderVerification,
} from "@/lib/skillora-provider-verification.functions";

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
  const queryClient = useQueryClient();
  const loadFeedback = useServerFn(getAdminFeedback);
  const loadProviderQueue = useServerFn(getProviderVerificationQueue);
  const changeProviderVerification = useServerFn(updateProviderVerification);
  const feedback = useQuery({
    queryKey: ["skillora-admin-feedback"],
    queryFn: () => loadFeedback(),
    enabled: hasSession === true,
    retry: false,
  });
  const providerQueue = useQuery({
    queryKey: ["skillora-provider-verification-queue"],
    queryFn: () => loadProviderQueue(),
    enabled: hasSession === true,
    retry: false,
  });
  const providerVerification = useMutation({
    mutationFn: changeProviderVerification,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["skillora-provider-verification-queue"] });
    },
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
        {providerQueue.isLoading ? (
          <p className="mb-6 text-sm text-muted-foreground">Loading professional applications…</p>
        ) : null}
        {providerQueue.isError ? (
          <div className="mb-6 max-w-xl border border-destructive/20 bg-destructive/10 p-5">
            <h2 className="font-bold text-destructive">Professional approvals are private</h2>
            <p className="mt-2 text-sm leading-6 text-destructive">{providerQueue.error.message}</p>
          </div>
        ) : null}
        {providerQueue.data ? (
          <section className="mb-10 border border-border bg-card p-6">
            <p className="text-sm font-semibold text-primary">PROFESSIONAL APPROVALS</p>
            <h2 className="mt-2 text-2xl font-bold text-foreground">
              Workers waiting to be visible in search
            </h2>
            <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
              Approve a registered professional after reviewing their profile. Approved
              professionals with a published service are shown to customers.
            </p>
            {providerQueue.data.length > 0 ? (
              <div className="mt-6 space-y-3">
                {providerQueue.data.map((provider) => (
                  <article
                    key={provider.id}
                    className="grid gap-4 border border-border bg-background p-5 sm:grid-cols-[minmax(0,1fr)_auto]"
                  >
                    <div className="min-w-0">
                      <h3 className="font-bold text-foreground">{provider.businessName}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{provider.headline}</p>
                      {provider.serviceArea ? (
                        <p className="mt-2 text-sm text-muted-foreground">
                          Service area: {provider.serviceArea}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        disabled={providerVerification.isPending}
                        onClick={() =>
                          providerVerification.mutate({
                            data: { providerId: provider.id, status: "approved" },
                          })
                        }
                      >
                        Approve
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={providerVerification.isPending}
                        onClick={() =>
                          providerVerification.mutate({
                            data: { providerId: provider.id, status: "rejected" },
                          })
                        }
                      >
                        Reject
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-5 text-sm text-muted-foreground">
                No professional profiles are waiting for approval.
              </p>
            )}
            {providerVerification.error ? (
              <p className="mt-4 text-sm text-destructive">{providerVerification.error.message}</p>
            ) : null}
          </section>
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

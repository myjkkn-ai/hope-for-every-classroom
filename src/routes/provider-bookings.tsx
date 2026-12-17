import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { CalendarCheck, ClipboardList } from "lucide-react";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";

import { SkilloraHeader } from "@/components/skillora-header";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { bookingStatusLabel, canCompleteBooking, canRespondToBookingRequest } from "@/lib/skillora-booking-rules";
import { completeSkilloraBooking, getProviderBookings, respondToBookingRequest } from "@/lib/skillora-bookings.functions";

export const Route = createFileRoute("/provider-bookings")({
  head: () => ({
    meta: [
      { title: "Booking Requests | Skillora" },
      { name: "description", content: "Review and manage the Skillora booking requests sent to you." },
      { property: "og:title", content: "Booking Requests | Skillora" },
      { property: "og:description", content: "Review and manage the Skillora booking requests sent to you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProviderBookingsPage,
});

function ProviderBookingsPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const getBookings = useServerFn(getProviderBookings);
  const respond = useServerFn(respondToBookingRequest);
  const complete = useServerFn(completeSkilloraBooking);
  const queryClient = useQueryClient();

  const bookingsQuery = useQuery({
    queryKey: ["skillora-provider-bookings", userId],
    queryFn: () => getBookings(),
    enabled: userId !== null,
    retry: false,
  });

  const respondMutation = useMutation({
    mutationFn: respond,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["skillora-provider-bookings", userId] });
    },
  });

  const completeMutation = useMutation({
    mutationFn: complete,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["skillora-provider-bookings", userId] });
    },
  });

  useEffect(() => {
    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();
      setUserId(data.session?.user.id ?? null);
    };
    void loadSession().catch(() => setUserId(null));
  }, []);

  const bookings = bookingsQuery.data ?? [];

  return (
    <main className="min-h-screen bg-background">
      <SkilloraHeader />
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary">
            <ClipboardList className="size-4" /> BOOKING REQUESTS
          </p>
          <h1 className="mt-3 text-4xl font-bold text-foreground">Manage your bookings.</h1>
          <p className="mt-4 max-w-xl leading-7 text-muted-foreground">Accept or decline new requests, then mark a service complete once the work is done.</p>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        {userId === null ? (
          <div className="border border-border bg-card p-6">
            <p className="leading-7 text-muted-foreground">Sign in to manage your booking requests.</p>
            <Button asChild className="mt-5">
              <Link to="/auth">Sign in</Link>
            </Button>
          </div>
        ) : null}
        {userId !== null && bookingsQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading your bookings…</p> : null}
        {bookingsQuery.isError ? <p className="border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">Your bookings could not be loaded. Please try again.</p> : null}
        {userId !== null && !bookingsQuery.isLoading && bookings.length === 0 ? (
          <div className="border border-dashed border-border bg-card p-8 text-center">
            <CalendarCheck className="mx-auto size-7 text-primary" />
            <h2 className="mt-4 font-bold text-foreground">No bookings yet</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Requests from customers will appear here.</p>
          </div>
        ) : null}
        <div className="space-y-4">
          {bookings.map((booking) => (
            <article key={booking.id} className="border border-border bg-card p-6">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
                <div className="min-w-0">
                  <p className="font-bold text-foreground">{booking.serviceName}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{booking.customerName}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(booking.scheduledFor))}</p>
                  {booking.customerNote ? <p className="mt-3 text-sm leading-6 text-foreground">“{booking.customerNote}”</p> : null}
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-bold text-foreground">{booking.quotedAmount !== null ? `₹${booking.quotedAmount}` : "—"}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{bookingStatusLabel(booking.status)}</p>
                </div>
              </div>
              {canRespondToBookingRequest(booking.status) ? (
                <div className="mt-4 flex gap-3">
                  <Button type="button" size="sm" disabled={respondMutation.isPending} onClick={() => respondMutation.mutate({ data: { bookingId: booking.id, action: "accept" } })}>
                    Accept
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={respondMutation.isPending}
                    onClick={() => respondMutation.mutate({ data: { bookingId: booking.id, action: "decline" } })}
                  >
                    Decline
                  </Button>
                </div>
              ) : null}
              {canCompleteBooking(booking.status) ? (
                <div className="mt-4">
                  <Button type="button" size="sm" disabled={completeMutation.isPending} onClick={() => completeMutation.mutate({ data: { bookingId: booking.id } })}>
                    Mark complete
                  </Button>
                </div>
              ) : null}
              {respondMutation.error ? <p className="mt-3 text-sm text-destructive">{respondMutation.error.message}</p> : null}
              {completeMutation.error ? <p className="mt-3 text-sm text-destructive">{completeMutation.error.message}</p> : null}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

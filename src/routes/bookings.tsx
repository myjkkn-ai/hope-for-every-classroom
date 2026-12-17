import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { CalendarDays } from "lucide-react";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";

import { SkilloraHeader } from "@/components/skillora-header";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { bookingStatusLabel, canCancelBooking, isSkilloraPaymentMethod, paymentMethodLabel } from "@/lib/skillora-booking-rules";
import { cancelMyBooking, getMyBookings } from "@/lib/skillora-bookings.functions";

export const Route = createFileRoute("/bookings")({
  head: () => ({
    meta: [
      { title: "My Bookings | Skillora" },
      { name: "description", content: "Track your Skillora bookings, their status, and payment." },
      { property: "og:title", content: "My Bookings | Skillora" },
      { property: "og:description", content: "Track your Skillora bookings, their status, and payment." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MyBookingsPage,
});

function MyBookingsPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const getBookings = useServerFn(getMyBookings);
  const cancelBooking = useServerFn(cancelMyBooking);
  const queryClient = useQueryClient();

  const bookingsQuery = useQuery({
    queryKey: ["skillora-my-bookings", userId],
    queryFn: () => getBookings(),
    enabled: userId !== null,
    retry: false,
  });

  const cancelMutation = useMutation({
    mutationFn: cancelBooking,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["skillora-my-bookings", userId] });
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
            <CalendarDays className="size-4" /> MY BOOKINGS
          </p>
          <h1 className="mt-3 text-4xl font-bold text-foreground">Your scheduled services.</h1>
          <p className="mt-4 max-w-xl leading-7 text-muted-foreground">Track the status of each booking and pay the professional directly as agreed.</p>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        {userId === null ? (
          <div className="border border-border bg-card p-6">
            <p className="leading-7 text-muted-foreground">Sign in to see your bookings.</p>
            <Button asChild className="mt-5">
              <Link to="/auth">Sign in</Link>
            </Button>
          </div>
        ) : null}
        {userId !== null && bookingsQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading your bookings…</p> : null}
        {bookingsQuery.isError ? <p className="border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">Your bookings could not be loaded. Please try again.</p> : null}
        {userId !== null && !bookingsQuery.isLoading && bookings.length === 0 ? (
          <div className="border border-dashed border-border bg-card p-8 text-center">
            <h2 className="font-bold text-foreground">No bookings yet</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Book a professional from the services page to see it here.</p>
            <Button asChild className="mt-5">
              <Link to="/services" search={{ q: "" }}>
                Find a service
              </Link>
            </Button>
          </div>
        ) : null}
        <div className="space-y-4">
          {bookings.map((booking) => (
            <article key={booking.id} className="border border-border bg-card p-6">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
                <div className="min-w-0">
                  <p className="font-bold text-foreground">{booking.serviceName}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{booking.providerName}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(booking.scheduledFor))}</p>
                  {booking.paymentMethod && isSkilloraPaymentMethod(booking.paymentMethod) ? (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {paymentMethodLabel(booking.paymentMethod)} · {booking.paymentStatus === "paid" ? "Paid" : "Payment pending"}
                    </p>
                  ) : null}
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-bold text-foreground">{booking.quotedAmount !== null ? `₹${booking.quotedAmount}` : "—"}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{bookingStatusLabel(booking.status)}</p>
                </div>
              </div>
              {canCancelBooking(booking.status) ? (
                <Button type="button" variant="outline" size="sm" className="mt-4" disabled={cancelMutation.isPending} onClick={() => cancelMutation.mutate({ data: { bookingId: booking.id } })}>
                  Cancel booking
                </Button>
              ) : null}
            </article>
          ))}
        </div>
        {cancelMutation.error ? <p className="mt-4 text-sm text-destructive">{cancelMutation.error.message}</p> : null}
      </section>
    </main>
  );
}

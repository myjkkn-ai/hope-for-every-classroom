import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { format } from "date-fns";
import { ArrowLeft, CalendarDays, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";

import { SkilloraHeader } from "@/components/skillora-header";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { bookingDurationHoursOptions, bookingTimeSlots, computeQuotedAmount, isSkilloraPaymentMethod, paymentMethodLabel, paymentMethods, type SkilloraPaymentMethod } from "@/lib/skillora-booking-rules";
import { createSkilloraBooking } from "@/lib/skillora-bookings.functions";
import { describeProviderVerification } from "@/lib/skillora-provider-status";
import { getSkilloraServiceForBooking } from "@/lib/skillora-services.functions";

export const Route = createFileRoute("/book/$serviceId")({
  loader: async ({ context, params }) => {
    const service = await context.queryClient.ensureQueryData({
      queryKey: ["skillora-booking-service", params.serviceId],
      queryFn: () => getSkilloraServiceForBooking({ data: { serviceId: params.serviceId } }),
    });
    if (!service) throw notFound();
    return service;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `Book ${loaderData.providerName} | Skillora` : "Book a Professional | Skillora" },
      { name: "description", content: "Choose a date, time, and payment method to book a Skillora professional." },
      { name: "robots", content: "noindex" },
    ],
  }),
  notFoundComponent: () => (
    <main className="min-h-screen bg-background">
      <SkilloraHeader />
      <section className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-8">
        <h1 className="text-2xl font-bold text-foreground">This service is no longer available.</h1>
        <p className="mt-3 leading-7 text-muted-foreground">It may have been paused or removed by the professional.</p>
        <Button asChild className="mt-6">
          <Link to="/services" search={{ q: "" }}>
            Browse services
          </Link>
        </Button>
      </section>
    </main>
  ),
  component: BookingPage,
});

function BookingPage() {
  const service = Route.useLoaderData();
  const [userId, setUserId] = useState<string | null>(null);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [time, setTime] = useState("");
  const [durationHours, setDurationHours] = useState(1);
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<SkilloraPaymentMethod>(paymentMethods[0]);
  const createBooking = useServerFn(createSkilloraBooking);
  const queryClient = useQueryClient();
  const navigate = Route.useNavigate();

  useEffect(() => {
    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();
      setUserId(data.session?.user.id ?? null);
    };
    void loadSession().catch(() => setUserId(null));
  }, []);

  const bookingMutation = useMutation({
    mutationFn: createBooking,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["skillora-my-bookings"] });
      await navigate({ to: "/bookings" });
    },
  });

  const quotedAmount = service.priceAmount !== null ? computeQuotedAmount({ pricingModel: service.pricingModel, priceAmount: service.priceAmount, durationHours }) : null;
  const canSubmit = date !== undefined && time !== "" && quotedAmount !== null;

  const submitBooking = () => {
    if (!date || !time) return;
    const [hoursText, minutesText] = time.split(":");
    const scheduledFor = new Date(date);
    scheduledFor.setHours(Number(hoursText), Number(minutesText), 0, 0);
    bookingMutation.mutate({
      data: {
        serviceId: service.id,
        scheduledFor: scheduledFor.toISOString(),
        durationHours: service.pricingModel === "hourly" ? durationHours : undefined,
        note,
        paymentMethod,
      },
    });
  };

  const verification = describeProviderVerification(service.verificationStatus);

  return (
    <main className="min-h-screen bg-background">
      <SkilloraHeader />
      <section className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
        <Button asChild variant="quiet" size="sm" className="mb-6">
          <Link to="/services" search={{ q: "" }}>
            <ArrowLeft className="size-4" /> Back to services
          </Link>
        </Button>
        <div className="border border-border bg-card p-6 sm:p-8">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary">
            <ShieldCheck className="size-4" /> {verification.label.toUpperCase()}
          </p>
          <h1 className="mt-2 text-2xl font-bold text-foreground">{service.title}</h1>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            {service.providerName} · {service.providerHeadline}
          </p>
          <p className="mt-4 leading-7 text-muted-foreground">{service.description}</p>
          <p className="mt-4 text-lg font-bold text-foreground">
            {service.priceAmount !== null ? `₹${service.priceAmount}${service.pricingModel === "hourly" ? " / hour" : ""}` : "Contact for pricing"}
          </p>
        </div>

        {userId === null ? (
          <div className="mt-8 border border-border bg-card p-6 text-center">
            <p className="leading-7 text-muted-foreground">Sign in to book this professional.</p>
            <Button asChild className="mt-5">
              <Link to="/auth">Sign in to book</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-8 border border-border bg-card p-6 sm:p-8">
            <p className="text-sm font-semibold text-primary">SCHEDULE YOUR BOOKING</p>
            <h2 className="mt-2 text-xl font-bold text-foreground">Choose a date, time, and payment method.</h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <Label>Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button type="button" variant="outline" className="mt-2 w-full justify-start text-left font-normal">
                      <CalendarDays className="size-4" />
                      {date ? format(date, "PPP") : <span className="text-muted-foreground">Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      disabled={(day) => day < new Date(new Date().setHours(0, 0, 0, 0))}
                      className="pointer-events-auto p-3"
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <Label htmlFor="booking-time">Time</Label>
                <Select value={time} onValueChange={setTime}>
                  <SelectTrigger id="booking-time" className="mt-2">
                    <SelectValue placeholder="Pick a time" />
                  </SelectTrigger>
                  <SelectContent>
                    {bookingTimeSlots.map((slot) => (
                      <SelectItem key={slot} value={slot}>
                        {slot}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {service.pricingModel === "hourly" ? (
              <div className="mt-5">
                <Label htmlFor="booking-duration">Estimated duration</Label>
                <Select value={String(durationHours)} onValueChange={(value) => setDurationHours(Number(value))}>
                  <SelectTrigger id="booking-duration" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {bookingDurationHoursOptions.map((hours) => (
                      <SelectItem key={hours} value={String(hours)}>
                        {hours} hour{hours > 1 ? "s" : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}

            <div className="mt-5">
              <Label htmlFor="booking-note">
                Tell the professional what you need <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="booking-note"
                maxLength={1000}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                className="mt-2 min-h-24"
                placeholder="Share any details that will help them prepare."
              />
            </div>

            <div className="mt-6">
              <Label>How will you pay?</Label>
              <RadioGroup
                value={paymentMethod}
                onValueChange={(value) => {
                  if (isSkilloraPaymentMethod(value)) setPaymentMethod(value);
                }}
                className="mt-3 space-y-3"
              >
                {paymentMethods.map((method) => (
                  <label key={method} className="flex cursor-pointer items-start gap-3 border border-border p-4 has-[:checked]:border-primary has-[:checked]:bg-accent">
                    <RadioGroupItem value={method} id={`payment-${method}`} className="mt-0.5" />
                    <span className="text-sm leading-6 text-foreground">{paymentMethodLabel(method)}</span>
                  </label>
                ))}
              </RadioGroup>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Skillora does not process online payments yet. You pay the professional directly, and they confirm payment when they mark the job complete.
              </p>
            </div>

            {quotedAmount !== null ? <p className="mt-6 text-lg font-bold text-foreground">Total: ₹{quotedAmount}</p> : null}
            {bookingMutation.error ? <p className="mt-4 border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">{bookingMutation.error.message}</p> : null}
            <Button type="button" className="mt-6 w-full" disabled={!canSubmit || bookingMutation.isPending} onClick={submitBooking}>
              {bookingMutation.isPending ? "Confirming booking…" : "Confirm booking"}
            </Button>
          </div>
        )}
      </section>
    </main>
  );
}

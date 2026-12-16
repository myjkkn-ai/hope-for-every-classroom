import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { MessageSquareText, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";

import { SkilloraHeader } from "@/components/skillora-header";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { createSkilloraReview, getSkilloraReviewCenter } from "@/lib/skillora-reviews.functions";

export const Route = createFileRoute("/reviews")({
  head: () => ({
    meta: [
      { title: "Customer Reviews | Skillora" },
      { name: "description", content: "Read Skillora customer reviews and share feedback after a completed service." },
      { property: "og:title", content: "Customer Reviews | Skillora" },
      { property: "og:description", content: "Read Skillora customer reviews and share feedback after a completed service." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReviewsPage,
});

function ReviewsPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const getReviewCenter = useServerFn(getSkilloraReviewCenter);
  const createReview = useServerFn(createSkilloraReview);
  const queryClient = useQueryClient();
  const reviewCenter = useQuery({
    queryKey: ["skillora-review-center", userId],
    queryFn: () => getReviewCenter(),
    enabled: userId !== null,
    retry: false,
  });
  const createReviewMutation = useMutation({
    mutationFn: createReview,
    onSuccess: async () => {
      setSelectedBookingId(null);
      setRating(0);
      setComment("");
      await queryClient.invalidateQueries({ queryKey: ["skillora-review-center", userId] });
    },
  });

  useEffect(() => {
    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();
      setUserId(data.session?.user.id ?? null);
    };
    void loadSession().catch(() => setUserId(null));
  }, []);

  const submitReview = () => {
    if (!selectedBookingId || rating === 0) return;
    createReviewMutation.mutate({ data: { bookingId: selectedBookingId, rating, comment } });
  };

  const openBookings = reviewCenter.data?.completedBookings.filter((booking) => !booking.reviewed) ?? [];

  return (
    <main className="min-h-screen bg-background">
      <SkilloraHeader />
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary"><MessageSquareText className="size-4" /> CUSTOMER REVIEWS</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold text-foreground sm:text-5xl">Experiences shared by Skillora customers.</h1>
          <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">Rate a service after it is completed. Your feedback helps other customers choose with confidence.</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[.82fr_1.18fr]">
        <div>
          <p className="text-sm font-semibold text-primary">YOUR COMPLETED SERVICES</p>
          <h2 className="mt-2 text-2xl font-bold text-foreground">Leave an honest review</h2>
          {userId === null ? <div className="mt-6 border border-border bg-card p-6"><p className="leading-7 text-muted-foreground">Sign in to rate a completed service and see your review options.</p><Button asChild className="mt-5"><Link to="/auth">Sign in to review</Link></Button></div> : null}
          {userId !== null && reviewCenter.isLoading ? <p className="mt-6 text-sm text-muted-foreground">Loading your completed services…</p> : null}
          {reviewCenter.isError ? <p className="mt-6 border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">Your review options could not be loaded. Please try again.</p> : null}
          {userId !== null && !reviewCenter.isLoading && !reviewCenter.isError && openBookings.length === 0 ? <div className="mt-6 border border-dashed border-border bg-card p-6"><p className="font-semibold text-foreground">No completed services to review yet.</p><p className="mt-2 text-sm leading-6 text-muted-foreground">When a service is marked complete, it will appear here for your feedback.</p></div> : null}
          <div className="mt-6 space-y-3">
            {openBookings.map((booking) => <button key={booking.id} type="button" onClick={() => setSelectedBookingId(booking.id)} className={`w-full border p-5 text-left transition-colors ${selectedBookingId === booking.id ? "border-primary bg-accent" : "border-border bg-card hover:border-primary"}`}><p className="font-bold text-foreground">{booking.serviceName}</p><p className="mt-1 text-sm text-muted-foreground">Completed service</p></button>)}
          </div>
          {selectedBookingId ? <div className="mt-5 border border-border bg-card p-5"><p className="font-semibold text-foreground">Your rating</p><div className="mt-3 flex gap-1">{[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" onClick={() => setRating(value)} className="p-1" aria-label={`Give ${value} stars`}><Star className={`size-7 ${value <= rating ? "fill-primary text-primary" : "text-muted-foreground"}`} /></button>)}</div><label className="mt-5 block text-sm font-semibold text-foreground" htmlFor="review-comment">Share your feedback <span className="font-normal text-muted-foreground">(optional)</span></label><textarea id="review-comment" value={comment} maxLength={1500} onChange={(event) => setComment(event.target.value)} className="mt-2 min-h-28 w-full border border-input bg-background p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="What would help another customer?" /><p className="mt-1 text-right text-xs text-muted-foreground">{comment.length}/1500</p>{createReviewMutation.error ? <p className="mt-3 text-sm text-destructive">{createReviewMutation.error.message}</p> : null}<Button type="button" className="mt-4 w-full" disabled={rating === 0 || createReviewMutation.isPending} onClick={submitReview}>{createReviewMutation.isPending ? "Sharing review…" : "Share review"}</Button></div> : null}
        </div>
        <div>
          <p className="text-sm font-semibold text-primary">FROM THE COMMUNITY</p>
          <h2 className="mt-2 text-2xl font-bold text-foreground">Recent customer feedback</h2>
          <div className="mt-6 space-y-4">
            {reviewCenter.data?.customerReviews.map((review) => <article key={review.id} className="border border-border bg-card p-6"><div className="flex items-start justify-between gap-4"><div><p className="font-bold text-foreground">{review.serviceName}</p><p className="mt-1 text-sm text-muted-foreground">{review.providerName}</p></div><p className="flex shrink-0 items-center gap-1 text-sm font-bold text-primary"><Star className="size-4 fill-primary" /> {review.rating}/5</p></div>{review.comment ? <p className="mt-5 leading-7 text-muted-foreground">“{review.comment}”</p> : <p className="mt-5 text-sm italic text-muted-foreground">Customer left a rating without a written comment.</p>}</article>)}
            {userId !== null && !reviewCenter.isLoading && !reviewCenter.isError && reviewCenter.data?.customerReviews.length === 0 ? <div className="border border-dashed border-border bg-card p-8 text-center"><p className="font-semibold text-foreground">No customer reviews have been shared yet.</p><p className="mt-2 text-sm leading-6 text-muted-foreground">Completed service feedback will appear here for signed-in customers.</p></div> : null}
          </div>
        </div>
      </section>
    </main>
  );
}
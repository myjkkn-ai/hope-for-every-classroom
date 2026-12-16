import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, MessageSquareText, Star } from "lucide-react";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";

import { SkilloraHeader } from "@/components/skillora-header";
import { Button } from "@/components/ui/button";
import { createUserFeedback } from "@/lib/feedback.functions";

const ratingLabels = ["", "Very poor", "Needs improvement", "Good", "Very good", "Excellent"];

export const Route = createFileRoute("/feedback")({
  head: () => ({
    meta: [
      { title: "App Feedback | Skillora" },
      { name: "description", content: "Share your overall feedback to help improve the Skillora marketplace." },
      { property: "og:title", content: "App Feedback | Skillora" },
      { property: "og:description", content: "Share your overall feedback to help improve the Skillora marketplace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FeedbackPage,
});

function FeedbackPage() {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const saveFeedback = useServerFn(createUserFeedback);
  const feedbackMutation = useMutation({
    mutationFn: saveFeedback,
    onSuccess: () => {
      setSubmitted(true);
      setRating(0);
      setComment("");
    },
  });

  const submitFeedback = () => {
    if (rating === 0) return;
    feedbackMutation.mutate({ data: { rating, comment } });
  };

  const shareMoreFeedback = () => {
    setSubmitted(false);
    feedbackMutation.reset();
  };

  return (
    <main className="min-h-screen bg-background">
      <SkilloraHeader />
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary"><MessageSquareText className="size-4" /> APP FEEDBACK</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight text-foreground sm:text-5xl">Help us make Skillora better.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">Tell us about your overall experience using Skillora. Your feedback helps us improve the marketplace for customers and professionals.</p>
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        {submitted ? <div className="border border-primary/30 bg-accent p-8 text-center sm:p-12"><CheckCircle2 className="mx-auto size-11 text-primary" /><h2 className="mt-5 text-2xl font-bold text-foreground">Thank you for your feedback.</h2><p className="mx-auto mt-3 max-w-lg leading-7 text-muted-foreground">Your thoughts have been shared with the Skillora team and will help guide future improvements.</p><Button type="button" variant="outline" className="mt-7" onClick={shareMoreFeedback}>Share more feedback</Button></div> : <div className="border border-border bg-card p-6 sm:p-9"><p className="text-sm font-semibold text-primary">YOUR EXPERIENCE</p><h2 className="mt-2 text-2xl font-bold text-foreground">How would you rate Skillora overall?</h2><div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Overall Skillora rating">{[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" className="rounded-md p-2 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Rate Skillora ${value} out of 5`} aria-pressed={rating === value} onClick={() => setRating(value)}><Star className={`size-9 ${value <= rating ? "fill-primary text-primary" : "text-muted-foreground"}`} /></button>)}</div>{rating > 0 ? <p className="mt-2 text-sm font-semibold text-primary">{ratingLabels[rating]}</p> : <p className="mt-2 text-sm text-muted-foreground">Choose a rating from 1 to 5 stars.</p>}<label className="mt-8 block text-sm font-semibold text-foreground" htmlFor="app-feedback-comment">What would you like us to know? <span className="font-normal text-muted-foreground">(optional)</span></label><textarea id="app-feedback-comment" value={comment} maxLength={1000} onChange={(event) => setComment(event.target.value)} className="mt-2 min-h-36 w-full rounded-md border border-input bg-background p-3 text-sm text-foreground outline-hidden focus-visible:ring-2 focus-visible:ring-ring" placeholder="Tell us what is working well, what could be clearer, or what you would like to see next." /><p className="mt-1 text-right text-xs text-muted-foreground">{comment.length}/1000</p>{feedbackMutation.error ? <p className="mt-4 border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">{feedbackMutation.error.message}</p> : null}<Button type="button" className="mt-6" disabled={rating === 0 || feedbackMutation.isPending} onClick={submitFeedback}>{feedbackMutation.isPending ? "Sending feedback…" : "Send feedback"}</Button></div>}
      </section>
    </main>
  );
}
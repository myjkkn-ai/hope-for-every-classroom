import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { BookOpen, CheckCircle2, HandCoins, HeartHandshake, IndianRupee } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { createDonationPledge } from "@/lib/donation-pledges.functions";
import { donationAmounts, donationFundDetails, donationFunds, minimumDonationAmount, type DonationFund } from "@/lib/donation-options";

export const Route = createFileRoute("/funding")({
  head: () => ({
    meta: [
      { title: "Fund Student Futures | EduHope" },
      { name: "description", content: "Fund student grants, books, and stationery through EduHope." },
      { property: "og:title", content: "Fund Student Futures | EduHope" },
      { property: "og:description", content: "Fund student grants, books, and stationery through EduHope." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FundingPage,
});

function FundingPage() {
  const submitDonationPledge = useServerFn(createDonationPledge);
  const [fund, setFund] = useState<DonationFund>("grants");
  const [amount, setAmount] = useState(1000);
  const [customAmount, setCustomAmount] = useState("");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedAmount = customAmount === "" ? amount : Number(customAmount);

  const submitDonation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!Number.isInteger(selectedAmount) || selectedAmount < minimumDonationAmount) {
      setError(`Please enter a whole amount of at least ₹${minimumDonationAmount}.`);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      await submitDonationPledge({ data: { donorName, donorEmail, amountInr: selectedAmount, fund } });
      setMessage("Thank you. Your donation has been recorded and secure payment will open as soon as Razorpay is connected.");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "We could not record your donation request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-background pb-12">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link to="/" className="flex items-center gap-2 text-foreground" aria-label="EduHope home">
          <span className="grid size-10 place-items-center rounded-md bg-primary text-primary-foreground"><HeartHandshake className="size-5" /></span>
          <span className="text-xl font-black tracking-wide">EduHope</span>
        </Link>
        <div className="flex items-center gap-2"><Button asChild variant="outline" size="sm"><Link to="/community">Donor community</Link></Button><Button asChild variant="quiet" size="sm"><Link to="/">Student support</Link></Button></div>
      </header>

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_.82fr] lg:items-center">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-primary"><HandCoins className="size-4" /> FUND A FUTURE</p>
            <h1 className="mt-3 max-w-2xl text-4xl font-black leading-tight text-foreground sm:text-5xl">Turn a small gift into a student’s next step.</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">Choose whether your gift supports small education grants or the books and stationery students need to keep learning.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="border-l-4 border-secondary pl-4"><IndianRupee className="size-6 text-primary" /><p className="mt-4 font-black text-foreground">Education grants</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Help with exam fees, learning needs, and travel.</p></div>
            <div className="border-l-4 border-primary pl-4"><BookOpen className="size-6 text-primary" /><p className="mt-4 font-black text-foreground">Learning supplies</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Help deliver books, notebooks, and study tools.</p></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
        <form onSubmit={submitDonation} className="rounded-lg border border-border bg-card p-5 shadow-action sm:p-7">
          <div><p className="text-sm font-bold text-primary">YOUR GIFT</p><h2 className="mt-1 text-2xl font-black text-foreground">Choose where your donation goes</h2></div>
          <fieldset className="mt-7"><legend className="text-sm font-bold text-foreground">Fund</legend><div className="mt-3 grid gap-3 sm:grid-cols-2">{donationFunds.map((fundId) => { const detail = donationFundDetails[fundId]; const active = fund === fundId; return <Button key={fundId} type="button" variant={active ? "primary" : "outline"} aria-pressed={active} onClick={() => setFund(fundId)} className="h-auto min-h-28 items-start justify-start whitespace-normal p-4 text-left"><span><span className="block font-bold">{detail.title}</span><span className={`mt-1 block text-xs font-normal leading-5 ${active ? "text-primary-foreground/85" : "text-muted-foreground"}`}>{detail.description}</span></span></Button>; })}</div></fieldset>
          <fieldset className="mt-7"><legend className="text-sm font-bold text-foreground">Amount</legend><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{donationAmounts.map((donationAmount) => <Button key={donationAmount} type="button" variant={customAmount === "" && amount === donationAmount ? "warm" : "outline"} aria-pressed={customAmount === "" && amount === donationAmount} onClick={() => { setAmount(donationAmount); setCustomAmount(""); }}>₹{donationAmount.toLocaleString("en-IN")}</Button>)}</div><div className="mt-3"><label className="text-sm font-bold text-foreground" htmlFor="custom-donation-amount">Other amount</label><div className="relative mt-2"><IndianRupee className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" /><input id="custom-donation-amount" value={customAmount} onChange={(event) => setCustomAmount(event.target.value.replace(/[^0-9]/g, ""))} inputMode="numeric" placeholder={`Minimum ₹${minimumDonationAmount}`} className="h-11 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={7} /></div></div></fieldset>
          <div className="mt-7 grid gap-5 sm:grid-cols-2"><div><label className="text-sm font-bold text-foreground" htmlFor="donor-name">Your name</label><input id="donor-name" value={donorName} onChange={(event) => setDonorName(event.target.value)} className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" autoComplete="name" maxLength={100} required /></div><div><label className="text-sm font-bold text-foreground" htmlFor="donor-email">Email address</label><input id="donor-email" value={donorEmail} onChange={(event) => setDonorEmail(event.target.value)} className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" autoComplete="email" type="email" maxLength={254} required /></div></div>
          {error && <p className="mt-5 rounded-md bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive" role="alert">{error}</p>}
          {message && <p className="mt-5 flex items-center gap-2 rounded-md bg-mint px-3 py-3 text-sm font-semibold text-mint-foreground" role="status"><CheckCircle2 className="size-4 shrink-0" />{message}</p>}
          <Button type="submit" className="mt-7 w-full" disabled={isSubmitting}>{isSubmitting ? "Recording your donation…" : `Give ₹${selectedAmount.toLocaleString("en-IN")}`}<HeartHandshake className="size-4" /></Button>
        </form>
      </section>
    </main>
  );
}
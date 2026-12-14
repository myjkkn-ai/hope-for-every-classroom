import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  CircleHelp,
  ClipboardList,
  HandHeart,
  Heart,
  IndianRupee,
  MessageCircleHeart,
  NotebookPen,
  Sparkles,
  Truck,
} from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { getCareerPlan } from "@/lib/career-planner.functions";
import { createUserFeedback } from "@/lib/feedback.functions";
import { createSupportRequest } from "@/lib/support-requests.functions";
import { createStationeryOrder, getStationeryOrderTracking } from "@/lib/stationery-orders.functions";
import { stationeryItems, supportOptions, type SupportOption } from "@/lib/support-options";

const supportGroups = [
  {
    kind: "career" as const,
    title: "Plan your future",
    description: "Get friendly guidance to choose a course, build skills, and find the right next step.",
    icon: BriefcaseBusiness,
    tone: "bg-sky text-sky-foreground",
  },
  {
    kind: "finance" as const,
    title: "Small help, right on time",
    description: "Request small financial assistance for a learning need when it matters most.",
    icon: IndianRupee,
    tone: "bg-mint text-mint-foreground",
  },
  {
    kind: "materials" as const,
    title: "Books & stationery",
    description: "Ask for notebooks, pens, textbooks, and reference books for your studies.",
    icon: NotebookPen,
    tone: "bg-sun text-sun-foreground",
  },
];

function scrollToSupport() {
  document.getElementById("support")?.scrollIntoView({ behavior: "smooth" });
}

function scrollToCareerPlanner() {
  document.getElementById("career-planner")?.scrollIntoView({ behavior: "smooth" });
}

function SupportCard({ option, active, onChoose }: { option: SupportOption; active: boolean; onChoose: (option: SupportOption) => void }) {
  return (
    <article className={`flex h-full flex-col rounded-lg border p-5 transition-colors ${active ? "border-primary bg-accent" : "border-border bg-background"}`}>
      <p className="text-sm font-bold text-primary">{option.detail}</p>
      <h3 className="mt-3 text-lg font-black text-foreground">{option.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{option.description}</p>
      <Button className="mt-5 w-full" variant={active ? "primary" : "outline"} onClick={() => onChoose(option)}>
        {active ? "Selected" : "Choose this help"}
        {active ? <CheckCircle2 className="size-4" /> : <ArrowRight className="size-4" />}
      </Button>
    </article>
  );
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EduHope | Opportunities for Every Learner" },
      { name: "description", content: "Discover grants, learning materials, and mentorship through EduHope." },
      { property: "og:title", content: "EduHope | Opportunities for Every Learner" },
      { property: "og:description", content: "Discover grants, learning materials, and mentorship through EduHope." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [activeStep, setActiveStep] = useState(0);
  const [selectedSupport, setSelectedSupport] = useState<SupportOption | null>(null);
  const [requestSent, setRequestSent] = useState(false);
  const [supportRequestError, setSupportRequestError] = useState<string | null>(null);
  const [isSendingSupportRequest, setIsSendingSupportRequest] = useState(false);
  const [interests, setInterests] = useState("");
  const [goals, setGoals] = useState("");
  const [careerPlan, setCareerPlan] = useState<string | null>(null);
  const [plannerError, setPlannerError] = useState<string | null>(null);
  const [isPlanning, setIsPlanning] = useState(false);
  const [stationeryItemIds, setStationeryItemIds] = useState<string[]>([]);
  const [studentName, setStudentName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [schoolLevel, setSchoolLevel] = useState("High school");
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderTrackingCode, setOrderTrackingCode] = useState<string | null>(null);
  const [isOrdering, setIsOrdering] = useState(false);
  const [trackingCode, setTrackingCode] = useState("");
  const [trackingResult, setTrackingResult] = useState<{ status: string; itemIds: string[]; createdAt: string } | null>(null);
  const [trackingError, setTrackingError] = useState<string | null>(null);
  const [isCheckingTracking, setIsCheckingTracking] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState<number | null>(null);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [isSendingFeedback, setIsSendingFeedback] = useState(false);
  const requestCareerPlan = useServerFn(getCareerPlan);
  const submitSupportRequest = useServerFn(createSupportRequest);
  const submitStationeryOrder = useServerFn(createStationeryOrder);
  const checkStationeryOrder = useServerFn(getStationeryOrderTracking);
  const submitFeedback = useServerFn(createUserFeedback);
  const steps = ["Choose what you need", "See your support plan", "Send your request"];

  const chooseSupport = (option: SupportOption) => {
    setSelectedSupport(option);
    setRequestSent(false);
    setSupportRequestError(null);
    setActiveStep(1);
    window.__lovableEvents?.track?.("project.support_selected", {
      support_type: option.kind,
      support_option: option.id,
    });
  };

  const sendSupportRequest = async () => {
    if (!selectedSupport) return;
    setIsSendingSupportRequest(true);
    setSupportRequestError(null);
    try {
      await submitSupportRequest({ data: { supportType: selectedSupport.kind, supportOption: selectedSupport.id } });
      setRequestSent(true);
      setActiveStep(2);
      window.__lovableEvents?.track?.("project.support_request_submitted", {
        support_type: selectedSupport.kind,
        support_option: selectedSupport.id,
      });
    } catch (error) {
      setSupportRequestError(error instanceof Error ? error.message : "Your support request could not be sent. Please try again.");
    } finally {
      setIsSendingSupportRequest(false);
    }
  };

  const createCareerPlan = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (interests.trim().length < 3 || goals.trim().length < 3) {
      setPlannerError("Please share a little about both your interests and your education goal.");
      return;
    }

    setIsPlanning(true);
    setPlannerError(null);
    setCareerPlan(null);
    try {
      const result = await requestCareerPlan({ data: { interests, goals } });
      setCareerPlan(result.plan);
    } catch {
      setPlannerError("The career guide is not available right now. Please try again soon.");
    } finally {
      setIsPlanning(false);
    }
  };

  const toggleStationeryItem = (itemId: string) => {
    setStationeryItemIds((currentItemIds) => currentItemIds.includes(itemId) ? currentItemIds.filter((id) => id !== itemId) : [...currentItemIds, itemId]);
    setOrderError(null);
  };

  const createStationeryRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const phoneIsValid = /^\+?[0-9][0-9\s-]{6,18}$/.test(contactPhone.trim());
    if (studentName.trim().length < 2 || !phoneIsValid || deliveryAddress.trim().length < 10 || stationeryItemIds.length === 0) {
      setOrderError("Please add your name, a valid phone number, a full delivery address, and at least one item.");
      return;
    }

    setIsOrdering(true);
    setOrderError(null);
    try {
      const result = await submitStationeryOrder({ data: { studentName, contactPhone, deliveryAddress, schoolLevel, itemIds: stationeryItemIds } });
      setOrderTrackingCode(result.trackingCode);
      setTrackingCode(result.trackingCode);
      setTrackingResult({ status: result.status, itemIds: stationeryItemIds, createdAt: new Date().toISOString() });
    } catch (error) {
      setOrderError(error instanceof Error ? error.message : "Your stationery request could not be sent. Please try again.");
    } finally {
      setIsOrdering(false);
    }
  };

  const checkTracking = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsCheckingTracking(true);
    setTrackingError(null);
    try {
      const result = await checkStationeryOrder({ data: { trackingCode: trackingCode.trim().toUpperCase() } });
      setTrackingResult(result);
    } catch (error) {
      setTrackingResult(null);
      setTrackingError(error instanceof Error ? error.message : "We could not check this request right now. Please try again.");
    } finally {
      setIsCheckingTracking(false);
    }
  };

  const sendFeedback = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (feedbackRating === null) {
      setFeedbackError("Please choose a rating before sending feedback.");
      return;
    }

    setIsSendingFeedback(true);
    setFeedbackError(null);
    try {
      await submitFeedback({ data: { rating: feedbackRating, comment: feedbackComment } });
      setFeedbackSent(true);
      setFeedbackComment("");
    } catch (error) {
      setFeedbackError(error instanceof Error ? error.message : "We could not save your feedback. Please try again.");
    } finally {
      setIsSendingFeedback(false);
    }
  };

  return (
    <main className="min-h-screen bg-background pb-10">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="/" className="flex items-center gap-2 text-foreground" aria-label="EduHope home">
          <span className="grid size-10 place-items-center rounded-md bg-primary text-primary-foreground"><HandHeart className="size-5" /></span>
          <span className="text-xl font-black tracking-wide">EduHope</span>
        </a>
        <nav className="hidden items-center gap-7 text-sm font-semibold text-muted-foreground md:flex" aria-label="Main navigation">
          <a href="#opportunities" className="hover:text-foreground">Opportunities</a>
          <a href="#support" className="hover:text-foreground">How it works</a>
          <a href="#community" className="hover:text-foreground">Community</a>
          <Link to="/funding" className="hover:text-foreground">Fund EduHope</Link>
          <Link to="/community" className="hover:text-foreground">Donor community</Link>
        </nav>
        <div className="hidden sm:block"><Button variant="outline" size="sm" onClick={scrollToSupport}>Find support</Button></div>
        <Button className="sm:hidden" variant="warm" size="sm" asChild><Link to="/funding">Give</Link></Button>
      </header>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 pb-12 pt-8 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:pt-14">
        <div className="animate-rise-in">
          <p className="mb-5 flex items-center gap-2 text-sm font-bold text-primary"><Sparkles className="size-4" /> YOUR EDUCATION MATTERS</p>
           <h1 className="max-w-xl text-5xl font-black leading-[1.04] tracking-normal text-foreground sm:text-6xl">A little help can open a whole future.</h1>
           <p className="mt-6 max-w-lg text-lg leading-8 text-muted-foreground">EduHope connects students with career guidance, small education help, books, and stationery to keep learning.</p>
          <div className="mt-8 flex flex-wrap gap-3">
             <Button onClick={scrollToSupport}>Explore support <ArrowRight className="size-4" /></Button>
             <Button variant="quiet" onClick={scrollToCareerPlanner}><CircleHelp className="size-4" /> Get career guidance</Button>
          </div>
          <div className="mt-9 flex items-center gap-3 text-sm font-semibold text-muted-foreground"><span className="flex -space-x-2"><span className="grid size-8 place-items-center rounded-full border-2 border-background bg-mint text-mint-foreground">A</span><span className="grid size-8 place-items-center rounded-full border-2 border-background bg-sun text-sun-foreground">R</span><span className="grid size-8 place-items-center rounded-full border-2 border-background bg-sky text-sky-foreground">N</span></span> Joined by 2,400+ hopeful learners</div>
        </div>
        <div className="animate-rise-in relative mx-auto w-full max-w-md rounded-lg border border-border bg-card p-5 shadow-action [animation-delay:120ms]">
          <div className="flex items-start justify-between"><div><p className="text-sm font-bold text-primary">YOUR PATH</p><h2 className="mt-1 text-2xl font-black">Your next step</h2></div><span className="grid size-11 place-items-center rounded-md bg-sun text-sun-foreground"><Heart className="size-5 fill-current" /></span></div>
          <div className="mt-7 space-y-4">
             {steps.map((step, index) => <Button key={step} type="button" variant="outline" onClick={() => setActiveStep(index)} className={`h-auto w-full justify-start gap-4 border p-4 text-left ${activeStep === index ? "border-primary bg-accent" : "bg-card"}`}><span className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-black ${activeStep === index ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{index + 1}</span><span className="text-sm font-bold text-foreground">{step}</span>{activeStep === index && <ArrowRight className="ml-auto size-4 text-primary" />}</Button>)}
          </div>
           <Button className="mt-6 w-full" variant="warm" onClick={scrollToSupport}>Choose your support <ArrowRight className="size-4" /></Button>
        </div>
      </section>

      <section id="support" className="border-y border-border bg-card py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8"><div className="max-w-2xl"><p className="text-sm font-bold text-primary">MADE FOR YOU</p><h2 className="mt-1 text-3xl font-black">Choose the help you need today</h2><p className="mt-3 text-muted-foreground">Start with one request. You can return when another kind of support would help.</p></div>
          <div className="mt-8 grid gap-5 lg:grid-cols-3">{supportGroups.map(({ kind, title, description, icon: Icon, tone }) => <section key={kind} className="rounded-lg border border-border bg-card p-5"><span className={`grid size-11 place-items-center rounded-md ${tone}`}><Icon className="size-5" /></span><h3 className="mt-5 text-xl font-black">{title}</h3><p className="mt-2 min-h-12 text-sm leading-6 text-muted-foreground">{description}</p><div className="mt-5 grid gap-3">{supportOptions.filter((option) => option.kind === kind).map((option) => <SupportCard key={option.id} option={option} active={selectedSupport?.id === option.id} onChoose={chooseSupport} />)}</div></section>)}</div>
          <div className="mt-8 flex flex-col gap-4 rounded-lg border border-primary bg-accent p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-bold text-primary">YOUR REQUEST</p><h3 className="mt-1 text-xl font-black">{selectedSupport ? selectedSupport.title : "Choose a support option to begin"}</h3><p className="mt-1 text-sm text-muted-foreground">{requestSent ? "Your request is ready for a support volunteer to review." : selectedSupport ? selectedSupport.detail : "Your chosen support will appear here."}</p>{supportRequestError && <p className="mt-3 text-sm font-semibold text-destructive" role="alert">{supportRequestError}</p>}</div><Button disabled={!selectedSupport || requestSent || isSendingSupportRequest} onClick={sendSupportRequest}>{isSendingSupportRequest ? "Sending request…" : requestSent ? "Request sent" : "Send request"}{requestSent ? <CheckCircle2 className="size-4" /> : <ArrowRight className="size-4" />}</Button></div>
        </div>
      </section>

      <section id="stationery-order" className="border-y border-border bg-muted py-14">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl"><p className="flex items-center gap-2 text-sm font-bold text-primary"><NotebookPen className="size-4" /> STATIONERY REQUEST</p><h2 className="mt-2 text-3xl font-black">Order the books and supplies you need.</h2><p className="mt-3 text-muted-foreground">Choose the essentials for your studies, share a safe delivery address, then keep your tracking code.</p></div>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_.8fr] lg:items-start">
            <div className="rounded-lg border border-border bg-card p-5 shadow-action">
              <form onSubmit={createStationeryRequest} className="space-y-6">
                <fieldset><legend className="text-sm font-bold text-foreground">Choose your items</legend><div className="mt-3 grid gap-3 sm:grid-cols-2">{stationeryItems.map((item) => { const selected = stationeryItemIds.includes(item.id); return <Button key={item.id} type="button" variant={selected ? "primary" : "outline"} onClick={() => toggleStationeryItem(item.id)} aria-pressed={selected} className="h-auto min-h-24 w-full items-start justify-start whitespace-normal p-4 text-left"><ClipboardList className="mt-0.5 size-4 shrink-0" /><span><span className="block font-bold">{item.title}</span><span className={`mt-1 block text-xs font-normal leading-5 ${selected ? "text-primary-foreground/85" : "text-muted-foreground"}`}>{item.description}</span></span></Button>; })}</div></fieldset>
                <div className="grid gap-5 sm:grid-cols-2"><div><label className="text-sm font-bold text-foreground" htmlFor="student-name">Student name</label><input id="student-name" value={studentName} onChange={(event) => setStudentName(event.target.value)} className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={100} autoComplete="name" required /></div><div><label className="text-sm font-bold text-foreground" htmlFor="contact-phone">Phone number</label><input id="contact-phone" value={contactPhone} onChange={(event) => setContactPhone(event.target.value)} className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={20} inputMode="tel" autoComplete="tel" required /></div></div>
                <div className="grid gap-5 sm:grid-cols-[1fr_.8fr]"><div><label className="text-sm font-bold text-foreground" htmlFor="delivery-address">Delivery address</label><textarea id="delivery-address" value={deliveryAddress} onChange={(event) => setDeliveryAddress(event.target.value)} className="mt-2 min-h-24 w-full resize-y rounded-md border border-input bg-background px-3 py-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={300} autoComplete="street-address" required /></div><div><label className="text-sm font-bold text-foreground" htmlFor="school-level">School level</label><select id="school-level" value={schoolLevel} onChange={(event) => setSchoolLevel(event.target.value)} className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"><option>Primary school</option><option>Middle school</option><option>High school</option><option>College or vocational course</option></select></div></div>
                {orderError && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive" role="alert">{orderError}</p>}
                <Button type="submit" className="w-full" disabled={isOrdering}>{isOrdering ? "Sending your request…" : "Send stationery request"}<Truck className="size-4" /></Button>
              </form>
              {orderTrackingCode && <div className="mt-6 border-t border-border pt-5" aria-live="polite"><p className="text-sm font-bold text-primary">REQUEST SENT</p><p className="mt-1 text-sm text-muted-foreground">Keep this delivery tracking code:</p><p className="mt-2 font-mono text-xl font-black text-foreground">{orderTrackingCode}</p></div>}
            </div>
            <aside className="rounded-lg border border-border bg-card p-5"><div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-md bg-sky text-sky-foreground"><Truck className="size-5" /></span><div><p className="text-sm font-bold text-primary">DELIVERY TRACKING</p><h3 className="mt-1 text-xl font-black">Check your request</h3></div></div><form onSubmit={checkTracking} className="mt-5 space-y-3"><label className="text-sm font-bold text-foreground" htmlFor="tracking-code">Tracking code</label><input id="tracking-code" value={trackingCode} onChange={(event) => setTrackingCode(event.target.value.toUpperCase())} placeholder="EH-XXXXXXXXXXXX" className="h-11 w-full rounded-md border border-input bg-background px-3 font-mono text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={15} required /><Button type="submit" variant="outline" className="w-full" disabled={isCheckingTracking}>{isCheckingTracking ? "Checking…" : "Check delivery status"}</Button></form>{trackingError && <p className="mt-4 rounded-md bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive" role="alert">{trackingError}</p>}{trackingResult && <div className="mt-5 border-t border-border pt-5" aria-live="polite"><p className="text-sm font-bold text-primary">STATUS</p><p className="mt-1 text-lg font-black capitalize text-foreground">{trackingResult.status}</p><p className="mt-3 text-sm font-bold text-foreground">Requested items</p><ul className="mt-2 space-y-1 text-sm text-muted-foreground">{trackingResult.itemIds.map((itemId) => <li key={itemId}>• {stationeryItems.find((item) => item.id === itemId)?.title ?? itemId}</li>)}</ul></div>}</aside>
          </div>
        </div>
      </section>

      <section id="career-planner" className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[.86fr_1.14fr] lg:items-start">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-primary"><Sparkles className="size-4" /> CAREER GUIDANCE</p>
            <h2 className="mt-2 text-3xl font-black leading-tight">Find a direction that feels like you.</h2>
            <p className="mt-4 max-w-md leading-7 text-muted-foreground">Tell EduHope what interests you and what you hope to achieve. You will get a few possible paths and learning steps you can start with.</p>
            <div className="mt-6 border-l-4 border-secondary pl-4"><p className="font-bold">Practical, not perfect</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Your guide is a starting point. Take your time, talk with people you trust, and keep exploring.</p></div>
          </div>
          <div className="rounded-lg border border-border bg-card p-5 shadow-action">
            <form onSubmit={createCareerPlan} className="space-y-5">
              <div><label className="text-sm font-bold text-foreground" htmlFor="career-interests">What interests you?</label><textarea id="career-interests" value={interests} onChange={(event) => setInterests(event.target.value)} placeholder="For example: drawing, fixing things, helping people, science, computers..." className="mt-2 min-h-24 w-full resize-y rounded-md border border-input bg-background px-3 py-3 text-sm leading-6 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={600} /></div>
              <div><label className="text-sm font-bold text-foreground" htmlFor="career-goals">What do you want to learn or achieve?</label><textarea id="career-goals" value={goals} onChange={(event) => setGoals(event.target.value)} placeholder="For example: finish school, choose a course, learn a job skill..." className="mt-2 min-h-24 w-full resize-y rounded-md border border-input bg-background px-3 py-3 text-sm leading-6 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={600} /></div>
              {plannerError && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive" role="alert">{plannerError}</p>}
              <Button type="submit" className="w-full" disabled={isPlanning}>{isPlanning ? "Creating your guidance…" : "Create my career guide"}<Sparkles className="size-4" /></Button>
            </form>
            {careerPlan && <div className="mt-6 border-t border-border pt-5" aria-live="polite"><p className="text-sm font-bold text-primary">YOUR CAREER GUIDE</p><div className="mt-3 whitespace-pre-wrap text-sm leading-7 text-foreground">{careerPlan}</div></div>}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[.8fr_1.2fr] lg:items-center"><div><p className="text-sm font-bold text-primary">NOT ALONE</p><h2 className="mt-2 text-3xl font-black leading-tight">Education support should feel simple and human.</h2></div><div className="grid gap-4 sm:grid-cols-3"><div className="border-l-4 border-primary pl-4"><p className="text-2xl font-black">01</p><p className="mt-2 font-bold">Choose your need</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Select career, financial, or book support.</p></div><div className="border-l-4 border-secondary pl-4"><p className="text-2xl font-black">02</p><p className="mt-2 font-bold">Share your request</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Send one clear request for review.</p></div><div className="border-l-4 border-primary pl-4"><p className="text-2xl font-black">03</p><p className="mt-2 font-bold">Keep moving</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Get help for your next learning step.</p></div></div></section>

      <section id="feedback" className="border-y border-border bg-muted py-14"><div className="mx-auto grid max-w-6xl gap-8 px-5 sm:px-8 lg:grid-cols-[.8fr_1.2fr] lg:items-start"><div><p className="flex items-center gap-2 text-sm font-bold text-primary"><MessageCircleHeart className="size-4" /> YOUR VOICE</p><h2 className="mt-2 text-3xl font-black leading-tight">How did EduHope work for you?</h2><p className="mt-4 max-w-md leading-7 text-muted-foreground">Your feedback helps us make support clearer, kinder, and more useful for every learner.</p></div><div className="rounded-lg border border-border bg-card p-5 shadow-action"><form onSubmit={sendFeedback} className="space-y-5"><fieldset><legend className="text-sm font-bold text-foreground">Your rating</legend><div className="mt-3 grid grid-cols-5 gap-2">{[1, 2, 3, 4, 5].map((rating) => <Button key={rating} type="button" variant={feedbackRating === rating ? "primary" : "outline"} onClick={() => { setFeedbackRating(rating); setFeedbackError(null); }} aria-pressed={feedbackRating === rating} aria-label={`${rating} out of 5`} className="h-11 px-2">{rating}</Button>)}</div></fieldset><div><label className="text-sm font-bold text-foreground" htmlFor="feedback-comment">Tell us more <span className="font-normal text-muted-foreground">(optional)</span></label><textarea id="feedback-comment" value={feedbackComment} onChange={(event) => setFeedbackComment(event.target.value)} placeholder="What helped? What could be better?" className="mt-2 min-h-28 w-full resize-y rounded-md border border-input bg-background px-3 py-3 text-sm leading-6 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={1000} /></div>{feedbackError && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive" role="alert">{feedbackError}</p>}<Button type="submit" className="w-full" disabled={isSendingFeedback || feedbackSent}>{isSendingFeedback ? "Sending feedback…" : feedbackSent ? "Feedback sent" : "Send feedback"}<MessageCircleHeart className="size-4" /></Button></form>{feedbackSent && <p className="mt-5 border-t border-border pt-5 text-sm font-semibold text-primary" role="status">Thank you for helping EduHope improve.</p>}</div></div></section>

      <section id="community" className="mx-auto max-w-6xl px-5 sm:px-8"><div className="flex flex-col gap-5 rounded-lg bg-primary p-7 text-primary-foreground sm:flex-row sm:items-center sm:justify-between"><div><p className="flex items-center gap-2 text-sm font-bold"><Heart className="size-4 fill-current" /> ONE STEP AT A TIME</p><h2 className="mt-2 text-2xl font-black">Every book, idea, and small help can keep a student learning.</h2></div><div className="flex flex-wrap gap-3"><Button variant="warm" onClick={scrollToSupport}>Find your support <ArrowRight className="size-4" /></Button><Button variant="outline" asChild><Link to="/community">Donor community</Link></Button></div></div></section>
    </main>
  );
}

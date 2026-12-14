import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { BookOpenCheck, ClipboardList, HandCoins, MessageCircleHeart, Sparkles, Truck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getAdminDashboard, updateAdminRequestStatus } from "@/lib/admin-dashboard.functions";
import { stationeryItems } from "@/lib/support-options";
import { donationPledgeStatuses, stationeryOrderStatuses, supportRequestStatuses } from "@/lib/request-statuses";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "EduHope Admin | Student Request Dashboard" },
      { name: "description", content: "Private EduHope request dashboard for fulfilling student assistance." },
      { property: "og:title", content: "EduHope Admin | Student Request Dashboard" },
      { property: "og:description", content: "Private EduHope request dashboard for fulfilling student assistance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminDashboard,
});

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function formatStationeryItems(requestedItems: unknown) {
  if (!Array.isArray(requestedItems)) return "No items listed";
  return requestedItems
    .filter((item): item is string => typeof item === "string")
    .map((itemId) => stationeryItems.find((item) => item.id === itemId)?.title ?? itemId)
    .join(", ");
}

function AdminDashboard() {
  const loadDashboard = useServerFn(getAdminDashboard);
  const changeStatus = useServerFn(updateAdminRequestStatus);
  const dashboard = useQuery({ queryKey: ["admin-dashboard"], queryFn: () => loadDashboard() });

  const updateStatus = async (requestType: "support" | "stationery" | "donation", requestId: string, status: string) => {
    if (requestType === "support") await changeStatus({ data: { requestType, requestId, status: supportRequestStatuses.find((item) => item === status) ?? "received" } });
    else if (requestType === "stationery") await changeStatus({ data: { requestType, requestId, status: stationeryOrderStatuses.find((item) => item === status) ?? "received" } });
    else await changeStatus({ data: { requestType, requestId, status: donationPledgeStatuses.find((item) => item === status) ?? "pledged" } });
    await dashboard.refetch();
  };

  if (dashboard.isPending) return <main className="min-h-screen bg-background px-5 py-16 text-center text-muted-foreground">Loading the private request dashboard…</main>;
  if (dashboard.isError || !dashboard.data) return <main className="min-h-screen bg-background px-5 py-16"><div className="mx-auto max-w-lg rounded-lg border border-border bg-card p-6 text-center"><h1 className="text-2xl font-black text-foreground">Private dashboard</h1><p className="mt-3 text-muted-foreground">Administrator access is needed to view student requests.</p></div></main>;

  const { supportRequests, careerQueries, stationeryOrders, donationPledges, userFeedback } = dashboard.data;
  return <main className="min-h-screen bg-background pb-12"><header className="border-b border-border bg-card"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8"><div><p className="text-sm font-bold text-primary">EDUHOPE</p><h1 className="mt-1 text-2xl font-black text-foreground">Student request dashboard</h1></div><Button variant="outline" onClick={() => dashboard.refetch()}>Refresh</Button></div></header><div className="mx-auto max-w-7xl px-5 py-8 sm:px-8"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><SummaryCard icon={ClipboardList} label="Support requests" value={supportRequests.length} /><SummaryCard icon={Sparkles} label="Career guidance" value={careerQueries.length} /><SummaryCard icon={Truck} label="Stationery orders" value={stationeryOrders.length} /><SummaryCard icon={HandCoins} label="Donations" value={donationPledges.length} /><SummaryCard icon={MessageCircleHeart} label="Feedback" value={userFeedback.length} /></div><section className="mt-9"><SectionTitle icon={ClipboardList} title="Support requests" /><div className="mt-4 grid gap-4">{supportRequests.length === 0 ? <EmptyState text="No support requests yet." /> : supportRequests.map((request) => <article key={request.id} className="rounded-lg border border-border bg-card p-5"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-bold capitalize text-primary">{request.support_type}</p><h2 className="mt-1 text-lg font-black text-foreground">{request.support_option.replaceAll("-", " ")}</h2><p className="mt-1 text-sm text-muted-foreground">Received {formatDate(request.created_at)}</p></div><StatusSelect value={request.status} values={supportRequestStatuses} onChange={(status) => updateStatus("support", request.id, status)} /></div></article>)}</div></section><section className="mt-10"><SectionTitle icon={HandCoins} title="Donation tracker" /><p className="mt-2 text-sm text-muted-foreground">Donation statuses are administrator bookkeeping and do not independently verify payment.</p><div className="mt-4 grid gap-4">{donationPledges.length === 0 ? <EmptyState text="No donations recorded yet." /> : donationPledges.map((donation) => <article key={donation.id} className="rounded-lg border border-border bg-card p-5"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-bold capitalize text-primary">{donation.fund} fund</p><h2 className="mt-1 text-lg font-black text-foreground">₹{donation.amount_inr.toLocaleString("en-IN")}</h2><p className="mt-1 text-sm text-muted-foreground">{donation.donor_name} · {donation.donor_email}</p><p className="mt-2 text-sm text-muted-foreground">Recorded {formatDate(donation.created_at)}</p></div><StatusSelect value={donation.status} values={donationPledgeStatuses} onChange={(status) => updateStatus("donation", donation.id, status)} /></div></article>)}</div></section><section className="mt-10"><SectionTitle icon={MessageCircleHeart} title="User feedback" /><div className="mt-4 grid gap-4">{userFeedback.length === 0 ? <EmptyState text="No feedback yet." /> : userFeedback.map((feedback) => <article key={feedback.id} className="rounded-lg border border-border bg-card p-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-lg font-black text-foreground">{feedback.rating} out of 5</p><p className="mt-1 text-sm text-muted-foreground">Received {formatDate(feedback.created_at)}</p>{feedback.comment && <p className="mt-4 max-w-3xl whitespace-pre-wrap text-sm leading-6 text-foreground">{feedback.comment}</p>}</div></div></article>)}</div></section><section className="mt-10"><SectionTitle icon={Truck} title="Stationery orders" /><div className="mt-4 grid gap-4">{stationeryOrders.length === 0 ? <EmptyState text="No stationery orders yet." /> : stationeryOrders.map((order) => <article key={order.id} className="rounded-lg border border-border bg-card p-5"><div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between"><div><p className="font-mono text-sm font-bold text-primary">{order.tracking_code}</p><h2 className="mt-1 text-lg font-black text-foreground">{order.student_name}</h2><p className="mt-1 text-sm text-muted-foreground">{order.contact_phone} · {order.school_level}</p><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{order.delivery_address}</p><p className="mt-3 text-sm font-bold text-foreground">Items: {formatStationeryItems(order.requested_items)}</p></div><StatusSelect value={order.status} values={stationeryOrderStatuses} onChange={(status) => updateStatus("stationery", order.id, status)} /></div></article>)}</div></section><section className="mt-10"><SectionTitle icon={BookOpenCheck} title="Career planner queries" /><div className="mt-4 grid gap-4">{careerQueries.length === 0 ? <EmptyState text="No career guidance queries yet." /> : careerQueries.map((query) => <article key={query.id} className="rounded-lg border border-border bg-card p-5"><div className="flex flex-col gap-4 sm:flex-row sm:justify-between"><div className="min-w-0"><p className="text-sm font-bold text-primary">Completed {formatDate(query.created_at)}</p><h2 className="mt-4 text-sm font-bold text-foreground">Interests</h2><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{query.interests}</p><h2 className="mt-4 text-sm font-bold text-foreground">Goal</h2><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{query.goals}</p></div><span className="h-fit rounded-md bg-mint px-3 py-2 text-sm font-bold text-mint-foreground">{query.status}</span></div></article>)}</div></section></div></main>;
}

function SummaryCard({ icon: Icon, label, value }: { icon: typeof ClipboardList; label: string; value: number }) {
  return <div className="rounded-lg border border-border bg-card p-5"><Icon className="size-5 text-primary" /><p className="mt-5 text-3xl font-black text-foreground">{value}</p><p className="mt-1 text-sm font-semibold text-muted-foreground">{label}</p></div>;
}

function SectionTitle({ icon: Icon, title }: { icon: typeof ClipboardList; title: string }) {
  return <h2 className="flex items-center gap-2 text-2xl font-black text-foreground"><Icon className="size-5 text-primary" />{title}</h2>;
}

function EmptyState({ text }: { text: string }) {
  return <p className="rounded-lg border border-dashed border-border bg-card p-5 text-sm text-muted-foreground">{text}</p>;
}

function StatusSelect({ value, values, onChange }: { value: string; values: readonly string[]; onChange: (value: string) => Promise<void> }) {
  return <select aria-label="Request status" value={value} onChange={(event) => { void onChange(event.target.value); }} className="h-10 rounded-md border border-input bg-background px-3 text-sm font-semibold capitalize text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">{values.map((status) => <option key={status} value={status}>{status}</option>)}</select>;
}
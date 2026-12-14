import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { HeartHandshake, LogOut, MessageCircleHeart, Send, UsersRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { createCommunityPost, getDonorCommunity, joinDonorCommunity } from "@/lib/donor-community.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/community")({
  head: () => ({
    meta: [
      { title: "Donor Community | EduHope" },
      { name: "description", content: "Private community conversations for EduHope donors." },
      { property: "og:title", content: "Donor Community | EduHope" },
      { property: "og:description", content: "Private community conversations for EduHope donors." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DonorCommunity,
});

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(value));
}

function DonorCommunity() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const loadCommunity = useServerFn(getDonorCommunity);
  const joinCommunity = useServerFn(joinDonorCommunity);
  const sharePost = useServerFn(createCommunityPost);
  const [userId, setUserId] = useState<string | null>(null);
  const community = useQuery({ queryKey: ["donor-community", userId], queryFn: () => loadCommunity(), enabled: userId !== null });
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [postBody, setPostBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => {
    let active = true;
    const loadUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (active) setUserId(data.user?.id ?? null);
    };
    const refreshUser = () => {
      void loadUser().catch(() => { if (active) setUserId(null); });
    };
    refreshUser();
    window.addEventListener("eduhop-auth-change", refreshUser);
    return () => {
      active = false;
      window.removeEventListener("eduhop-auth-change", refreshUser);
    };
  }, []);

  const refreshCommunity = async () => {
    await queryClient.invalidateQueries({ queryKey: ["donor-community", userId] });
  };

  const submitProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsJoining(true);
    try {
      await joinCommunity({ data: { displayName, bio } });
      await refreshCommunity();
    } catch (joinError) {
      setError(joinError instanceof Error ? joinError.message : "We could not set up your donor profile. Please try again.");
    } finally {
      setIsJoining(false);
    }
  };

  const submitPost = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!postBody.trim()) return;
    setError(null);
    setIsPosting(true);
    try {
      await sharePost({ data: { body: postBody } });
      setPostBody("");
      await refreshCommunity();
    } catch (postError) {
      setError(postError instanceof Error ? postError.message : "We could not share your update. Please try again.");
    } finally {
      setIsPosting(false);
    }
  };

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  };

  if (userId === null || community.isPending) return <main className="min-h-screen bg-background px-5 py-16 text-center text-muted-foreground">Loading the donor community…</main>;
  if (community.isError || !community.data) return <main className="min-h-screen bg-background px-5 py-16 text-center"><h1 className="text-2xl font-black text-foreground">The donor community is unavailable right now.</h1><p className="mt-3 text-muted-foreground">Please refresh and try again.</p></main>;

  const data = community.data;
  return <main className="min-h-screen bg-background pb-12"><header className="border-b border-border bg-card"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-md bg-primary text-primary-foreground"><HeartHandshake className="size-5" /></span><div><p className="text-sm font-bold text-primary">EDUHOPE</p><h1 className="text-xl font-black text-foreground">Donor community</h1></div></div><Button variant="outline" size="sm" onClick={signOut}><LogOut className="size-4" /> Sign out</Button></div></header><div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">{!data.member ? <section className="mx-auto max-w-xl rounded-lg border border-border bg-card p-6 shadow-action"><span className="grid size-11 place-items-center rounded-md bg-sun text-sun-foreground"><UsersRound className="size-5" /></span><h2 className="mt-6 text-2xl font-black text-foreground">Set up your donor profile</h2>{data.eligible ? <><p className="mt-3 leading-7 text-muted-foreground">Choose the name and introduction other EduHope donors will see with your messages.</p><form onSubmit={submitProfile} className="mt-6 space-y-5"><div><label className="text-sm font-bold text-foreground" htmlFor="community-name">Display name</label><input id="community-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={80} required /></div><div><label className="text-sm font-bold text-foreground" htmlFor="community-bio">Short introduction <span className="font-normal text-muted-foreground">(optional)</span></label><textarea id="community-bio" value={bio} onChange={(event) => setBio(event.target.value)} className="mt-2 min-h-24 w-full resize-y rounded-md border border-input bg-background px-3 py-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={240} /></div>{error && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive" role="alert">{error}</p>}<Button type="submit" className="w-full" disabled={isJoining}>{isJoining ? "Joining…" : "Join donor community"}<UsersRound className="size-4" /></Button></form></> : <p className="mt-3 leading-7 text-muted-foreground">This email does not have a recorded EduHope donation yet. Please use the email from your donation record.</p>}</section> : <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]"><section><div className="rounded-lg border border-border bg-card p-5 shadow-action"><p className="text-sm font-bold text-primary">SHARE AN UPDATE</p><h2 className="mt-1 text-2xl font-black text-foreground">Hello, {data.profile.display_name}</h2><form onSubmit={submitPost} className="mt-5"><label className="sr-only" htmlFor="community-post">Your update</label><textarea id="community-post" value={postBody} onChange={(event) => setPostBody(event.target.value)} placeholder="Share an idea, encouragement, or question with other donors…" className="min-h-28 w-full resize-y rounded-md border border-input bg-background px-3 py-3 text-sm leading-6 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={1000} />{error && <p className="mt-3 rounded-md bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive" role="alert">{error}</p>}<Button type="submit" className="mt-4" disabled={isPosting}>{isPosting ? "Sharing…" : "Share update"}<Send className="size-4" /></Button></form></div><div className="mt-8 space-y-4">{data.posts.length === 0 ? <p className="rounded-lg border border-dashed border-border bg-card p-5 text-sm text-muted-foreground">No community updates yet. Start the conversation.</p> : data.posts.map((post) => <article key={post.id} className="rounded-lg border border-border bg-card p-5"><div className="flex items-start justify-between gap-4"><div><p className="font-black text-foreground">{post.author?.display_name ?? "EduHope donor"}</p>{post.author?.bio && <p className="mt-1 text-sm text-muted-foreground">{post.author.bio}</p>}</div><p className="shrink-0 text-sm text-muted-foreground">{formatDate(post.created_at)}</p></div><p className="mt-4 whitespace-pre-wrap leading-7 text-foreground">{post.body}</p></article>)}</div></section><aside className="h-fit rounded-lg border border-border bg-muted p-5"><MessageCircleHeart className="size-5 text-primary" /><h2 className="mt-4 text-lg font-black text-foreground">Made by donors</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Share encouragement, ideas, and the moments that keep you giving.</p>{data.profile.bio && <div className="mt-5 border-t border-border pt-4"><p className="text-sm font-bold text-foreground">Your introduction</p><p className="mt-1 text-sm leading-6 text-muted-foreground">{data.profile.bio}</p></div>}</aside></div>}</div></main>;
}
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const communityProfileInput = z.object({
  displayName: z.string().trim().min(2).max(80),
  bio: z.string().trim().max(240).optional().transform((bio) => bio || null),
});

export const communityPostInput = z.object({
  body: z.string().trim().min(1).max(1000),
});

async function getDonorEmail(userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.auth.admin.getUserById(userId);
  if (error || !data.user.email) throw new Error("We could not confirm your donor email.");
  return data.user.email.trim().toLowerCase();
}

async function hasRecordedDonation(userId: string) {
  const email = await getDonorEmail(userId);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("donation_pledges").select("id").eq("donor_email", email).limit(1).maybeSingle();
  if (error) throw new Error("We could not confirm your donor record right now.");
  return data !== null;
}

export const getDonorCommunity = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: membership, error: membershipError } = await context.supabase.from("community_members").select("user_id, joined_at").eq("user_id", context.userId).maybeSingle();
    if (membershipError) throw new Error("We could not check community access right now.");

    if (!membership) return { member: false as const, eligible: await hasRecordedDonation(context.userId) };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [profileResponse, postsResponse] = await Promise.all([
      supabaseAdmin.from("profiles").select("id, display_name, bio").eq("id", context.userId).single(),
      supabaseAdmin.from("community_posts").select("id, author_id, body, created_at").order("created_at", { ascending: false }).limit(100),
    ]);
    if (profileResponse.error || postsResponse.error) throw new Error("We could not load the donor community right now.");

    const authorIds = postsResponse.data.map((post) => post.author_id);
    const { data: profiles, error: profilesError } = authorIds.length === 0 ? { data: [], error: null } : await supabaseAdmin.from("profiles").select("id, display_name, bio").in("id", authorIds);
    if (profilesError) throw new Error("We could not load donor profiles right now.");

    const profilesById = new Map(profiles.map((profile) => [profile.id, profile]));
    return {
      member: true as const,
      profile: profileResponse.data,
      posts: postsResponse.data.map((post) => ({ ...post, author: profilesById.get(post.author_id) ?? null })),
    };
  });

export const joinDonorCommunity = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => communityProfileInput.parse(input))
  .handler(async ({ data, context }) => {
    if (!await hasRecordedDonation(context.userId)) throw new Error("This email does not have a recorded EduHope donation yet.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ error: memberError }, { error: profileError }] = await Promise.all([
      supabaseAdmin.from("community_members").upsert({ user_id: context.userId }, { onConflict: "user_id" }),
      supabaseAdmin.from("profiles").upsert({ id: context.userId, display_name: data.displayName, bio: data.bio }, { onConflict: "id" }),
    ]);
    if (memberError || profileError) throw new Error("We could not set up your donor profile. Please try again.");
    return { joined: true as const };
  });

export const createCommunityPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => communityPostInput.parse(input))
  .handler(async ({ data, context }) => {
    if (!await hasRecordedDonation(context.userId)) throw new Error("This email does not have a recorded EduHope donation yet.");
    const { data: membership, error: membershipError } = await context.supabase.from("community_members").select("user_id").eq("user_id", context.userId).maybeSingle();
    if (membershipError || !membership) throw new Error("Join the donor community before sharing an update.");

    const { error } = await context.supabase.from("community_posts").insert({ author_id: context.userId, body: data.body });
    if (error) throw new Error("We could not share your update. Please try again.");
    return { created: true as const };
  });
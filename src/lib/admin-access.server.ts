import { createClient } from "@supabase/supabase-js";
import { getRequest } from "@tanstack/react-start/server";

import { getSessionUser } from "@/lib/auth.server";
import type { Database } from "@/integrations/supabase/types";

function createIdentityFetch(publishableKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(init?.headers);
    if (publishableKey.startsWith("sb_") && headers.get("Authorization") === `Bearer ${publishableKey}`) headers.delete("Authorization");
    headers.set("apikey", publishableKey);
    return fetch(input, { ...init, headers });
  };
}

export async function requireEduHopeAdmin() {
  const user = await getSessionUser();
  const request = getRequest();
  const identityToken = request?.headers.get("x-lovable-identity-token");
  const url = process.env["SUPABASE_URL"];
  const publishableKey = process.env["SUPABASE_PUBLISHABLE_KEY"];

  if (!user || !identityToken || !url || !publishableKey) throw new Error("Administrator access is required.");

  const identityClient = createClient<Database>(url, publishableKey, {
    accessToken: async () => identityToken,
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: createIdentityFetch(publishableKey) },
  });
  const { data: role, error } = await identityClient
    .from("user_roles")
    .select("role")
    .eq("user_id", user.userId)
    .eq("role", "admin")
    .maybeSingle();

  if (error || role?.role !== "admin") throw new Error("Administrator access is required.");
  return user;
}
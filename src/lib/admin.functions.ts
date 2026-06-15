import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getMyRoles = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId);
    return (data ?? []).map((r: any) => r.role as string);
  });

async function assertAdmin(context: any) {
  const { data, error } = await context.supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", context.userId);
  if (error) throw new Error(error.message);
  const roles = (data ?? []).map((r: any) => r.role);
  if (!roles.includes("admin") && !roles.includes("recruiter")) {
    throw new Error("Forbidden");
  }
}

export const listAllAnalyses = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("analyses")
      .select("id, title, created_at, user_id, result")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);
    const userIds = Array.from(new Set((data ?? []).map((a: any) => a.user_id)));
    const { data: profiles } = await supabaseAdmin
      .from("profiles")
      .select("user_id, full_name")
      .in("user_id", userIds.length ? userIds : ["00000000-0000-0000-0000-000000000000"]);
    const nameMap = new Map((profiles ?? []).map((p: any) => [p.user_id, p.full_name]));
    return (data ?? []).map((a: any) => ({
      id: a.id,
      title: a.title,
      created_at: a.created_at,
      candidate_name: a.result?.candidate_profile?.name || nameMap.get(a.user_id) || "Candidate",
      headline: a.result?.candidate_profile?.headline ?? "",
      hire_recommendation: a.result?.recruiter_summary?.hire_recommendation ?? "",
      top_role: a.result?.internship_matches?.[0]?.role ?? "",
      match_score: a.result?.internship_matches?.[0]?.match_score ?? null,
    }));
  });

export const grantAdminToSelf = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ code: z.string().min(1) }).parse(input))
  .handler(async ({ data, context }) => {
    const expected = process.env.ADMIN_BOOTSTRAP_CODE;
    if (!expected) throw new Error("Admin bootstrap is not configured. Set ADMIN_BOOTSTRAP_CODE secret.");
    if (data.code !== expected) throw new Error("Invalid code");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: context.userId, role: "admin" });
    if (error && !error.message.includes("duplicate")) throw new Error(error.message);
    return { ok: true };
  });
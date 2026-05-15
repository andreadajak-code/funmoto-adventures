import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getMyRoles = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    if (error) throw error;
    return { userId, roles: (data ?? []).map((r) => r.role as string) };
  });

export const listToursAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;
    const { data, error } = await supabase
      .from("tours")
      .select("id, slug, title, region, duration_label, difficulty, price_cents, currency, published, position")
      .order("position", { ascending: true });
    if (error) throw error;
    return data ?? [];
  });

export const listBikesAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;
    const { data, error } = await supabase
      .from("bikes")
      .select("id, slug, name, brand, category, daily_rate_cents, currency, stock, status, published, position")
      .order("position", { ascending: true });
    if (error) throw error;
    return data ?? [];
  });

export const getAdminStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;
    const [tours, bikes, submissions] = await Promise.all([
      supabase.from("tours").select("id", { count: "exact", head: true }),
      supabase.from("bikes").select("id", { count: "exact", head: true }),
      supabase.from("form_submissions").select("id", { count: "exact", head: true }),
    ]);
    return {
      tours: tours.count ?? 0,
      bikes: bikes.count ?? 0,
      submissions: submissions.count ?? 0,
    };
  });
import { supabaseAdmin } from "@/lib/supabase/admin";
export async function adminStatus(
  request: Request,
): Promise<200 | 401 | 403 | 503> {
  const token = request.headers
    .get("authorization")
    ?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return 401;
  try {
    const {
      data: { user },
      error: authError,
    } = await supabaseAdmin.auth.getUser(token);
    if (
      authError &&
      (!authError.status || authError.status >= 500 || authError.status === 429)
    )
      return 503;
    if (authError || !user) return 401;
    const { data, error } = await supabaseAdmin
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    if (error) return 503;
    return data?.role === "admin" ? 200 : 403;
  } catch {
    return 503;
  }
}
export async function admin(request: Request) {
  return (await adminStatus(request)) === 200;
}

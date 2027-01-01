import { supabase } from "@/lib/supabase/client";
export async function cmsRequest<T>(url: string, body?: object): Promise<T> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw Error("Hãy đăng nhập lại.");
  const res = await fetch("/api/admin/" + url, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    headers: {
      Authorization: "Bearer " + session.access_token,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await res.json();
  if (!res.ok) throw Error(result.message || "Không thể kết nối CMS.");
  return result;
}

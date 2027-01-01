import { createClient } from "@supabase/supabase-js";


export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

if (typeof window !== "undefined") {
  supabase.auth.onAuthStateChange((event,session)=>{
    if(event==="PASSWORD_RECOVERY" && session){
      sessionStorage.setItem("cms-recovery",session.user.id)
      if(location.pathname!=="/admin/cms/reset")location.replace("/admin/cms/reset")
    }
    if(event==="SIGNED_OUT") sessionStorage.removeItem("cms-recovery")
  })
}

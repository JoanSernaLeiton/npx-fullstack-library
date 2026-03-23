import type { createClient } from "@/shared/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;

export async function getTodosByUserId(supabase: Client, userId: string) {
  return supabase.from("todos").select("*").eq("user_id", userId);
}

export async function getTodoById(supabase: Client, id: string, userId: string) {
  return supabase
    .from("todos")
    .select("completed")
    .eq("id", id)
    .eq("user_id", userId)
    .single();
}

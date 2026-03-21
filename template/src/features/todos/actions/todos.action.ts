"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/shared/db";
import { todos } from "@/shared/db/schema";
import { createClient } from "@/shared/lib/supabase/server";

export async function addTodoAction(formData: FormData): Promise<void> {
  const title = formData.get("title");
  if (!title || typeof title !== "string" || title.trim() === "") return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await db.insert(todos).values({ userId: user.id, title: title.trim() });
  revalidatePath("/");
}

export async function toggleTodoAction(id: string): Promise<void> {
  const [todo] = await db.select().from(todos).where(eq(todos.id, id));
  if (!todo) return;

  await db.update(todos).set({ completed: !todo.completed }).where(eq(todos.id, id));
  revalidatePath("/");
}

export async function deleteTodoAction(id: string): Promise<void> {
  await db.delete(todos).where(eq(todos.id, id));
  revalidatePath("/");
}

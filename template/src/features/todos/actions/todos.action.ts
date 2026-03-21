"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/shared/db";
import { todos } from "@/shared/db/schema";
import type { ActionResult } from "@/shared/lib/action-result";
import { createClient } from "@/shared/lib/supabase/server";

export async function addTodoAction(formData: FormData): Promise<ActionResult> {
  const title = formData.get("title");
  if (!title || typeof title !== "string" || title.trim() === "") {
    return { status: "error", message: "El título no puede estar vacío" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "No autenticado" };

  try {
    await db.insert(todos).values({ userId: user.id, title: title.trim() });
    revalidatePath("/");
    return { status: "success", message: "Tarea agregada" };
  } catch {
    return { status: "error", message: "Error al agregar la tarea" };
  }
}

export async function toggleTodoAction(id: string): Promise<ActionResult> {
  try {
    const [todo] = await db.select().from(todos).where(eq(todos.id, id));
    if (!todo) return { status: "error", message: "Tarea no encontrada" };

    await db.update(todos).set({ completed: !todo.completed }).where(eq(todos.id, id));
    revalidatePath("/");
    return { status: "success", message: "Tarea actualizada" };
  } catch {
    return { status: "error", message: "Error al actualizar la tarea" };
  }
}

export async function deleteTodoAction(id: string): Promise<ActionResult> {
  try {
    await db.delete(todos).where(eq(todos.id, id));
    revalidatePath("/");
    return { status: "success", message: "Tarea eliminada" };
  } catch {
    return { status: "error", message: "Error al eliminar la tarea" };
  }
}

"use server";

import { revalidatePath } from "next/cache";

import { getTodoById } from "@/features/todos/queries/todos.queries";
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

  const { error } = await supabase
    .from("todos")
    .insert({ user_id: user.id, title: title.trim() });
  if (error) return { status: "error", message: "Error al agregar la tarea" };

  revalidatePath("/");
  return { status: "success", message: "Tarea agregada" };
}

export async function toggleTodoAction(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "No autenticado" };

  const { data: todo, error: fetchError } = await getTodoById(supabase, id, user.id);
  if (fetchError ?? !todo) return { status: "error", message: "Tarea no encontrada" };

  const { error } = await supabase
    .from("todos")
    .update({ completed: !todo.completed })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { status: "error", message: "Error al actualizar la tarea" };

  revalidatePath("/");
  return { status: "success", message: "Tarea actualizada" };
}

export async function deleteTodoAction(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "No autenticado" };

  const { error } = await supabase
    .from("todos")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { status: "error", message: "Error al eliminar la tarea" };

  revalidatePath("/");
  return { status: "success", message: "Tarea eliminada" };
}

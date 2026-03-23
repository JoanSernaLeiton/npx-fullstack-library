import { describe, it, expect, vi } from "vitest";

import { getTodoById, getTodosByUserId } from "../queries/todos.queries";

import type { createClient } from "@/shared/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;
interface QueryResult { data: unknown; error: unknown }

function makeSupabase(result: QueryResult) {
  const chain: Record<string, unknown> = {};
  chain.select = vi.fn(() => chain);
  chain.eq = vi.fn(() => chain);
  chain.single = vi.fn(() => Promise.resolve(result));
  chain.then = (
    onFulfilled: (v: QueryResult) => unknown,
    onRejected?: (e: unknown) => unknown
  ) => Promise.resolve(result).then(onFulfilled, onRejected);
  return { from: vi.fn(() => chain) } as unknown as Client;
}

describe("getTodosByUserId", () => {
  it("retorna los todos del usuario cuando la consulta tiene éxito", async () => {
    // Arrange
    const todos = [{ id: "1", title: "Tarea", completed: false, user_id: "u1" }];
    const supabase = makeSupabase({ data: todos, error: null });

    // Act
    const result = await getTodosByUserId(supabase, "u1");

    // Assert
    expect(result.data).toEqual(todos);
    expect(result.error).toBeNull();
  });

  it("retorna lista vacía cuando el usuario no tiene todos", async () => {
    // Arrange
    const supabase = makeSupabase({ data: [], error: null });

    // Act
    const result = await getTodosByUserId(supabase, "u1");

    // Assert
    expect(result.data).toEqual([]);
    expect(result.error).toBeNull();
  });

  it("retorna error cuando falla la consulta", async () => {
    // Arrange
    const dbError = new Error("DB error");
    const supabase = makeSupabase({ data: null, error: dbError });

    // Act
    const result = await getTodosByUserId(supabase, "u1");

    // Assert
    expect(result.data).toBeNull();
    expect(result.error).toBe(dbError);
  });
});

describe("getTodoById", () => {
  it("retorna el todo cuando existe y pertenece al usuario", async () => {
    // Arrange
    const todo = { id: "1", completed: false };
    const supabase = makeSupabase({ data: todo, error: null });

    // Act
    const result = await getTodoById(supabase, "1", "u1");

    // Assert
    expect(result.data).toEqual(todo);
    expect(result.error).toBeNull();
  });

  it("retorna error cuando el todo no existe", async () => {
    // Arrange
    const dbError = { code: "PGRST116" };
    const supabase = makeSupabase({ data: null, error: dbError });

    // Act
    const result = await getTodoById(supabase, "non-existent", "u1");

    // Assert
    expect(result.data).toBeNull();
    expect(result.error).toEqual(dbError);
  });

  it("retorna error cuando falla la consulta", async () => {
    // Arrange
    const dbError = new Error("DB error");
    const supabase = makeSupabase({ data: null, error: dbError });

    // Act
    const result = await getTodoById(supabase, "1", "u1");

    // Assert
    expect(result.data).toBeNull();
    expect(result.error).toBe(dbError);
  });
});

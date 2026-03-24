"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import { deleteTodoAction, toggleTodoAction } from "../actions/todos.action";

import { Spinner } from "@/shared/components/ui/spinner";
import type { SelectTodo } from "@/shared/db/todos.schema";

interface TodoListProps {
  items: SelectTodo[];
}

export function TodoList({ items }: TodoListProps) {
  const [isPending, startTransition] = useTransition();

  if (items.length === 0) {
    return (
      <p className="mt-4 text-center text-sm text-muted-foreground">
        No tienes tareas. ¡Agrega una!
      </p>
    );
  }

  return (
    <ul className="mt-4 space-y-2" data-testid="todo-list">
      {items.map((todo) => (
        <li
          key={todo.id}
          className="flex items-center justify-between rounded border p-3"
        >
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={todo.completed}
              disabled={isPending}
              onChange={() => {
                startTransition(async () => {
                  const result = await toggleTodoAction(todo.id);
                  if (result.status === "error") toast.error(result.message);
                  else toast.success(result.message);
                });
              }}
              aria-label={`Marcar "${todo.title}" como completada`}
            />
            <span className={todo.completed ? "line-through text-muted-foreground" : ""}>
              {todo.title}
            </span>
            {isPending && <Spinner className="size-4 text-muted-foreground" />}
          </label>
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              startTransition(async () => {
                const result = await deleteTodoAction(todo.id);
                if (result.status === "error") toast.error(result.message);
                else toast.success(result.message);
              });
            }}
            className="rounded px-2 py-1 text-sm text-destructive hover:bg-destructive/10"
            aria-label={`Eliminar "${todo.title}"`}
          >
            Eliminar
          </button>
        </li>
      ))}
    </ul>
  );
}

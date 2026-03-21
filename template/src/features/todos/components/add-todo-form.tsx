"use client";

import { useRef, useTransition } from "react";

import { addTodoAction } from "../actions/todos.action";

import { Button } from "@/shared/components/ui/button";

export function AddTodoForm() {
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      await addTodoAction(formData);
      if (inputRef.current) inputRef.current.value = "";
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2" data-testid="add-todo-form">
      <input
        ref={inputRef}
        name="title"
        type="text"
        placeholder="Nueva tarea…"
        required
        disabled={isPending}
        className="flex-1 rounded border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
        aria-label="Nueva tarea"
      />
      <Button type="submit" loading={isPending}>
        Agregar
      </Button>
    </form>
  );
}

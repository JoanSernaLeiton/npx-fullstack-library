import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { TodoList } from "../components/todo-list";

const mockToggle = vi.fn().mockResolvedValue(undefined);
const mockDelete = vi.fn().mockResolvedValue(undefined);

vi.mock("../actions/todos.action", () => ({
  toggleTodoAction: (...args: unknown[]): unknown => mockToggle(...args),
  deleteTodoAction: (...args: unknown[]): unknown => mockDelete(...args),
}));

const baseTodo = {
  id: "1",
  userId: "u1",
  title: "Comprar leche",
  completed: false,
  createdAt: new Date(),
};

describe("TodoList", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra mensaje vacío cuando no hay tareas", () => {
    // Arrange + Act
    render(<TodoList items={[]} />);

    // Assert
    expect(screen.getByText(/no tienes tareas/i)).toBeInTheDocument();
  });

  it("renderiza cada tarea en la lista", () => {
    // Arrange
    const items = [
      { ...baseTodo, id: "1", title: "Tarea uno" },
      { ...baseTodo, id: "2", title: "Tarea dos" },
    ];

    // Act
    render(<TodoList items={items} />);

    // Assert
    expect(screen.getByText("Tarea uno")).toBeInTheDocument();
    expect(screen.getByText("Tarea dos")).toBeInTheDocument();
  });

  it("aplica line-through a tareas completadas", () => {
    // Arrange
    const items = [{ ...baseTodo, completed: true }];

    // Act
    render(<TodoList items={items} />);

    // Assert
    expect(screen.getByText("Comprar leche")).toHaveClass("line-through");
  });

  it("llama a toggleTodoAction al cambiar el checkbox", async () => {
    // Arrange
    const user = userEvent.setup();
    render(<TodoList items={[baseTodo]} />);

    // Act
    await user.click(screen.getByRole("checkbox"));

    // Assert
    expect(mockToggle).toHaveBeenCalledWith("1");
  });

  it("llama a deleteTodoAction al pulsar Eliminar", async () => {
    // Arrange
    const user = userEvent.setup();
    render(<TodoList items={[baseTodo]} />);

    // Act
    await user.click(screen.getByRole("button", { name: /eliminar/i }));

    // Assert
    expect(mockDelete).toHaveBeenCalledWith("1");
  });
});

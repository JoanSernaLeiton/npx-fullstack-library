import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { TodoList } from "../components/todo-list";

const mockToastSuccess = vi.fn();
const mockToastError = vi.fn();

vi.mock("sonner", () => ({
  toast: {
    success: (...args: unknown[]): unknown => mockToastSuccess(...args),
    error: (...args: unknown[]): unknown => mockToastError(...args),
  },
  Toaster: () => null,
}));

const mockToggle = vi.fn();
const mockDelete = vi.fn();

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

  it("llama a toggleTodoAction al cambiar el checkbox y muestra toast success", async () => {
    // Arrange
    mockToggle.mockResolvedValue({ status: "success", message: "Tarea actualizada" });
    const user = userEvent.setup();
    render(<TodoList items={[baseTodo]} />);

    // Act
    await user.click(screen.getByRole("checkbox"));

    // Assert
    await waitFor(() => {
      expect(mockToggle).toHaveBeenCalledWith("1");
      expect(mockToastSuccess).toHaveBeenCalledWith("Tarea actualizada");
    });
  });

  it("muestra toast error cuando toggleTodoAction falla", async () => {
    // Arrange
    mockToggle.mockResolvedValue({ status: "error", message: "Error al actualizar la tarea" });
    const user = userEvent.setup();
    render(<TodoList items={[baseTodo]} />);

    // Act
    await user.click(screen.getByRole("checkbox"));

    // Assert
    await waitFor(() => {
      expect(mockToastError).toHaveBeenCalledWith("Error al actualizar la tarea");
    });
  });

  it("llama a deleteTodoAction al pulsar Eliminar y muestra toast success", async () => {
    // Arrange
    mockDelete.mockResolvedValue({ status: "success", message: "Tarea eliminada" });
    const user = userEvent.setup();
    render(<TodoList items={[baseTodo]} />);

    // Act
    await user.click(screen.getByRole("button", { name: /eliminar/i }));

    // Assert
    await waitFor(() => {
      expect(mockDelete).toHaveBeenCalledWith("1");
      expect(mockToastSuccess).toHaveBeenCalledWith("Tarea eliminada");
    });
  });

  it("muestra toast error cuando deleteTodoAction falla", async () => {
    // Arrange
    mockDelete.mockResolvedValue({ status: "error", message: "Error al eliminar la tarea" });
    const user = userEvent.setup();
    render(<TodoList items={[baseTodo]} />);

    // Act
    await user.click(screen.getByRole("button", { name: /eliminar/i }));

    // Assert
    await waitFor(() => {
      expect(mockToastError).toHaveBeenCalledWith("Error al eliminar la tarea");
    });
  });
});

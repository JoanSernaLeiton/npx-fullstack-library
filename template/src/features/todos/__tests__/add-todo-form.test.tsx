import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { AddTodoForm } from "../components/add-todo-form";

const mockToastSuccess = vi.fn();
const mockToastError = vi.fn();

vi.mock("sonner", () => ({
  toast: {
    success: (...args: unknown[]): unknown => mockToastSuccess(...args),
    error: (...args: unknown[]): unknown => mockToastError(...args),
  },
  Toaster: () => null,
}));

const mockAdd = vi.fn();

vi.mock("../actions/todos.action", () => ({
  addTodoAction: (...args: unknown[]): unknown => mockAdd(...args),
}));

describe("AddTodoForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renderiza el input y el botón Agregar", () => {
    // Arrange + Act
    render(<AddTodoForm />);

    // Assert
    expect(screen.getByRole("textbox", { name: /nueva tarea/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /agregar/i })).toBeInTheDocument();
  });

  it("llama a addTodoAction con el título al enviar el formulario", async () => {
    // Arrange
    mockAdd.mockResolvedValue({ status: "success", message: "Tarea agregada" });
    const user = userEvent.setup();
    render(<AddTodoForm />);

    // Act
    await user.type(screen.getByRole("textbox", { name: /nueva tarea/i }), "Mi tarea");
    await user.click(screen.getByRole("button", { name: /agregar/i }));

    // Assert
    await waitFor(() => {
      expect(mockAdd).toHaveBeenCalled();
    });
  });

  it("muestra toast success y limpia el input después de enviar con éxito", async () => {
    // Arrange
    mockAdd.mockResolvedValue({ status: "success", message: "Tarea agregada" });
    const user = userEvent.setup();
    render(<AddTodoForm />);
    const input = screen.getByRole("textbox", { name: /nueva tarea/i });

    // Act
    await user.type(input, "Tarea temporal");
    await user.click(screen.getByRole("button", { name: /agregar/i }));

    // Assert
    await waitFor(() => {
      expect(mockToastSuccess).toHaveBeenCalledWith("Tarea agregada");
      expect(input).toHaveValue("");
    });
  });

  it("muestra toast error cuando la acción falla", async () => {
    // Arrange
    mockAdd.mockResolvedValue({ status: "error", message: "Error al agregar la tarea" });
    const user = userEvent.setup();
    render(<AddTodoForm />);

    // Act
    await user.type(screen.getByRole("textbox", { name: /nueva tarea/i }), "Tarea fallida");
    await user.click(screen.getByRole("button", { name: /agregar/i }));

    // Assert
    await waitFor(() => {
      expect(mockToastError).toHaveBeenCalledWith("Error al agregar la tarea");
    });
  });

  it("no envía el formulario si el input está vacío (required)", async () => {
    // Arrange
    const user = userEvent.setup();
    render(<AddTodoForm />);

    // Act
    await user.click(screen.getByRole("button", { name: /agregar/i }));

    // Assert
    expect(mockAdd).not.toHaveBeenCalled();
  });
});

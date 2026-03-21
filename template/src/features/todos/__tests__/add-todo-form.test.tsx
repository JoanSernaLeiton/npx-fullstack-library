import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { AddTodoForm } from "../components/add-todo-form";

const mockAdd = vi.fn().mockResolvedValue(undefined);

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

  it("limpia el input después de enviar", async () => {
    // Arrange
    const user = userEvent.setup();
    render(<AddTodoForm />);
    const input = screen.getByRole("textbox", { name: /nueva tarea/i });

    // Act
    await user.type(input, "Tarea temporal");
    await user.click(screen.getByRole("button", { name: /agregar/i }));

    // Assert
    await waitFor(() => {
      expect(input).toHaveValue("");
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

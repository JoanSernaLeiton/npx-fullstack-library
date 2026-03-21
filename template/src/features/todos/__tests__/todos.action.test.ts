import { describe, it, expect, vi, beforeEach } from "vitest";

const mockInsert = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();
const mockSelectWhere = vi.fn();
const mockRevalidatePath = vi.fn();
const mockGetUser = vi.fn();

vi.mock("next/cache", () => ({
  revalidatePath: (path: string): unknown => mockRevalidatePath(path),
}));

vi.mock("@/shared/lib/supabase/server", () => ({
  createClient: vi.fn(() =>
    Promise.resolve({
      auth: { getUser: mockGetUser },
    })
  ),
}));

vi.mock("@/shared/db", () => ({
  db: {
    insert: vi.fn(() => ({ values: mockInsert })),
    update: vi.fn(() => ({ set: vi.fn(() => ({ where: mockUpdate })) })),
    delete: vi.fn(() => ({ where: mockDelete })),
    select: vi.fn(() => ({ from: vi.fn(() => ({ where: mockSelectWhere })) })),
  },
}));

vi.mock("@/shared/db/schema", () => ({
  todos: {},
}));

describe("addTodoAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retorna error si el título está vacío", async () => {
    // Arrange
    const { addTodoAction } = await import("../actions/todos.action");
    const fd = new FormData();
    fd.set("title", "  ");

    // Act
    const result = await addTodoAction(fd);

    // Assert
    expect(result.status).toBe("error");
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("retorna error si no hay usuario autenticado", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: null } });
    const { addTodoAction } = await import("../actions/todos.action");
    const fd = new FormData();
    fd.set("title", "Mi tarea");

    // Act
    const result = await addTodoAction(fd);

    // Assert
    expect(result.status).toBe("error");
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("inserta la tarea, llama a revalidatePath y retorna success cuando el usuario existe", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    mockInsert.mockResolvedValue(undefined);
    const { addTodoAction } = await import("../actions/todos.action");
    const fd = new FormData();
    fd.set("title", "Nueva tarea");

    // Act
    const result = await addTodoAction(fd);

    // Assert
    expect(result.status).toBe("success");
    expect(mockInsert).toHaveBeenCalledWith({ userId: "u1", title: "Nueva tarea" });
    expect(mockRevalidatePath).toHaveBeenCalledWith("/");
  });

  it("retorna error si el campo title no está presente", async () => {
    // Arrange
    const { addTodoAction } = await import("../actions/todos.action");
    const fd = new FormData();

    // Act
    const result = await addTodoAction(fd);

    // Assert
    expect(result.status).toBe("error");
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("retorna error si la inserción lanza una excepción", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    mockInsert.mockRejectedValue(new Error("DB error"));
    const { addTodoAction } = await import("../actions/todos.action");
    const fd = new FormData();
    fd.set("title", "Tarea fallida");

    // Act
    const result = await addTodoAction(fd);

    // Assert
    expect(result.status).toBe("error");
  });
});

describe("toggleTodoAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retorna error si la tarea no existe", async () => {
    // Arrange
    mockSelectWhere.mockResolvedValue([]);
    const { toggleTodoAction } = await import("../actions/todos.action");

    // Act
    const result = await toggleTodoAction("non-existent-id");

    // Assert
    expect(result.status).toBe("error");
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("invierte completed, llama a revalidatePath y retorna success", async () => {
    // Arrange
    mockSelectWhere.mockResolvedValue([{ id: "1", completed: false }]);
    mockUpdate.mockResolvedValue(undefined);
    const { toggleTodoAction } = await import("../actions/todos.action");

    // Act
    const result = await toggleTodoAction("1");

    // Assert
    expect(result.status).toBe("success");
    expect(mockUpdate).toHaveBeenCalled();
    expect(mockRevalidatePath).toHaveBeenCalledWith("/");
  });

  it("retorna error si la actualización lanza una excepción", async () => {
    // Arrange
    mockSelectWhere.mockRejectedValue(new Error("DB error"));
    const { toggleTodoAction } = await import("../actions/todos.action");

    // Act
    const result = await toggleTodoAction("1");

    // Assert
    expect(result.status).toBe("error");
  });
});

describe("deleteTodoAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("elimina la tarea, llama a revalidatePath y retorna success", async () => {
    // Arrange
    mockDelete.mockResolvedValue(undefined);
    const { deleteTodoAction } = await import("../actions/todos.action");

    // Act
    const result = await deleteTodoAction("1");

    // Assert
    expect(result.status).toBe("success");
    expect(mockDelete).toHaveBeenCalled();
    expect(mockRevalidatePath).toHaveBeenCalledWith("/");
  });

  it("retorna error si la eliminación lanza una excepción", async () => {
    // Arrange
    mockDelete.mockRejectedValue(new Error("DB error"));
    const { deleteTodoAction } = await import("../actions/todos.action");

    // Act
    const result = await deleteTodoAction("1");

    // Assert
    expect(result.status).toBe("error");
  });
});

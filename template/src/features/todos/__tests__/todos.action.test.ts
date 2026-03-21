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

  it("no hace nada si el título está vacío", async () => {
    // Arrange
    const { addTodoAction } = await import("../actions/todos.action");
    const fd = new FormData();
    fd.set("title", "  ");

    // Act
    await addTodoAction(fd);

    // Assert
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("no hace nada si no hay usuario autenticado", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: null } });
    const { addTodoAction } = await import("../actions/todos.action");
    const fd = new FormData();
    fd.set("title", "Mi tarea");

    // Act
    await addTodoAction(fd);

    // Assert
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("inserta la tarea y llama a revalidatePath cuando el usuario existe", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    mockInsert.mockResolvedValue(undefined);
    const { addTodoAction } = await import("../actions/todos.action");
    const fd = new FormData();
    fd.set("title", "Nueva tarea");

    // Act
    await addTodoAction(fd);

    // Assert
    expect(mockInsert).toHaveBeenCalledWith({ userId: "u1", title: "Nueva tarea" });
    expect(mockRevalidatePath).toHaveBeenCalledWith("/");
  });

  it("no hace nada si el campo title no está presente", async () => {
    // Arrange
    const { addTodoAction } = await import("../actions/todos.action");
    const fd = new FormData();

    // Act
    await addTodoAction(fd);

    // Assert
    expect(mockInsert).not.toHaveBeenCalled();
  });
});

describe("toggleTodoAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("no hace nada si la tarea no existe", async () => {
    // Arrange
    mockSelectWhere.mockResolvedValue([]);
    const { toggleTodoAction } = await import("../actions/todos.action");

    // Act
    await toggleTodoAction("non-existent-id");

    // Assert
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("invierte completed y llama a revalidatePath", async () => {
    // Arrange
    mockSelectWhere.mockResolvedValue([{ id: "1", completed: false }]);
    mockUpdate.mockResolvedValue(undefined);
    const { toggleTodoAction } = await import("../actions/todos.action");

    // Act
    await toggleTodoAction("1");

    // Assert
    expect(mockUpdate).toHaveBeenCalled();
    expect(mockRevalidatePath).toHaveBeenCalledWith("/");
  });
});

describe("deleteTodoAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("elimina la tarea y llama a revalidatePath", async () => {
    // Arrange
    mockDelete.mockResolvedValue(undefined);
    const { deleteTodoAction } = await import("../actions/todos.action");

    // Act
    await deleteTodoAction("1");

    // Assert
    expect(mockDelete).toHaveBeenCalled();
    expect(mockRevalidatePath).toHaveBeenCalledWith("/");
  });
});

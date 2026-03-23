import { describe, it, expect, vi, beforeEach } from "vitest";

const mockRevalidatePath = vi.fn();
const mockGetUser = vi.fn();
const mockFrom = vi.fn();

vi.mock("next/cache", () => ({
  revalidatePath: (path: string): unknown => mockRevalidatePath(path),
}));

vi.mock("@/shared/lib/supabase/server", () => ({
  createClient: vi.fn(() =>
    Promise.resolve({
      auth: { getUser: mockGetUser },
      from: mockFrom,
    })
  ),
}));

interface QueryResult { data: unknown; error: unknown }

function makeChain(result: QueryResult) {
  const chain: Record<string, unknown> = {};
  chain.insert = vi.fn(() => chain);
  chain.select = vi.fn(() => chain);
  chain.update = vi.fn(() => chain);
  chain.delete = vi.fn(() => chain);
  chain.eq = vi.fn(() => chain);
  chain.single = vi.fn(() => Promise.resolve(result));
  chain.then = (
    onFulfilled: (v: QueryResult) => unknown,
    onRejected?: (e: unknown) => unknown
  ) => Promise.resolve(result).then(onFulfilled, onRejected);
  return chain;
}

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
    expect(mockFrom).not.toHaveBeenCalled();
  });

  it("retorna error si el campo title no está presente", async () => {
    // Arrange
    const { addTodoAction } = await import("../actions/todos.action");
    const fd = new FormData();

    // Act
    const result = await addTodoAction(fd);

    // Assert
    expect(result.status).toBe("error");
    expect(mockFrom).not.toHaveBeenCalled();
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
    expect(mockFrom).not.toHaveBeenCalled();
  });

  it("inserta la tarea, llama a revalidatePath y retorna success cuando el usuario existe", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    mockFrom.mockReturnValue(makeChain({ data: null, error: null }));
    const { addTodoAction } = await import("../actions/todos.action");
    const fd = new FormData();
    fd.set("title", "Nueva tarea");

    // Act
    const result = await addTodoAction(fd);

    // Assert
    expect(result.status).toBe("success");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/");
  });

  it("retorna error si la inserción falla", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    mockFrom.mockReturnValue(makeChain({ data: null, error: new Error("DB error") }));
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

  it("retorna error si no hay usuario autenticado", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: null } });
    const { toggleTodoAction } = await import("../actions/todos.action");

    // Act
    const result = await toggleTodoAction("1");

    // Assert
    expect(result.status).toBe("error");
    expect(mockFrom).not.toHaveBeenCalled();
  });

  it("retorna error si la tarea no existe", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    mockFrom.mockReturnValue(
      makeChain({ data: null, error: { code: "PGRST116" } })
    );
    const { toggleTodoAction } = await import("../actions/todos.action");

    // Act
    const result = await toggleTodoAction("non-existent-id");

    // Assert
    expect(result.status).toBe("error");
  });

  it("invierte completed, llama a revalidatePath y retorna success", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    mockFrom
      .mockReturnValueOnce(makeChain({ data: { completed: false }, error: null }))
      .mockReturnValueOnce(makeChain({ data: null, error: null }));
    const { toggleTodoAction } = await import("../actions/todos.action");

    // Act
    const result = await toggleTodoAction("1");

    // Assert
    expect(result.status).toBe("success");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/");
  });

  it("retorna error si la actualización falla", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    mockFrom
      .mockReturnValueOnce(makeChain({ data: { completed: true }, error: null }))
      .mockReturnValueOnce(makeChain({ data: null, error: new Error("DB error") }));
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

  it("retorna error si no hay usuario autenticado", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: null } });
    const { deleteTodoAction } = await import("../actions/todos.action");

    // Act
    const result = await deleteTodoAction("1");

    // Assert
    expect(result.status).toBe("error");
    expect(mockFrom).not.toHaveBeenCalled();
  });

  it("elimina la tarea, llama a revalidatePath y retorna success", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    mockFrom.mockReturnValue(makeChain({ data: null, error: null }));
    const { deleteTodoAction } = await import("../actions/todos.action");

    // Act
    const result = await deleteTodoAction("1");

    // Assert
    expect(result.status).toBe("success");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/");
  });

  it("retorna error si la eliminación falla", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    mockFrom.mockReturnValue(makeChain({ data: null, error: new Error("DB error") }));
    const { deleteTodoAction } = await import("../actions/todos.action");

    // Act
    const result = await deleteTodoAction("1");

    // Assert
    expect(result.status).toBe("error");
  });
});

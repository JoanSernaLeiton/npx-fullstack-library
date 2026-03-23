import { describe, it, expect, vi, beforeEach } from "vitest";

const mockGetUser = vi.fn();
const mockFrom = vi.fn();
const mockRedirect = vi.fn();

vi.mock("@/shared/lib/supabase/server", () => ({
  createClient: vi.fn(() =>
    Promise.resolve({
      auth: { getUser: mockGetUser },
      from: mockFrom,
    })
  ),
}));

vi.mock("@/features/todos/components/todo-list", () => ({
  TodoList: () => <div data-testid="todo-list" />,
}));

vi.mock("@/features/todos/components/add-todo-form", () => ({
  AddTodoForm: () => <div data-testid="add-todo-form" />,
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string): unknown => mockRedirect(url),
}));

function makeTodosChain(data: unknown[]) {
  return {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn(() => Promise.resolve({ data, error: null })),
  };
}

describe("HomePage (protected)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRedirect.mockImplementation(() => { throw new Error("NEXT_REDIRECT"); });
  });

  it("redirects to /login when user is not authenticated", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: null } });
    const { default: HomePage } = await import("../(protected)/page");

    // Act + Assert
    await expect(HomePage()).rejects.toThrow("NEXT_REDIRECT");
    expect(mockRedirect).toHaveBeenCalledWith("/login");
  });

  it("renderiza la página con las tareas del usuario", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1", email: "user@example.com" } } });
    mockFrom.mockReturnValue(makeTodosChain([]));
    const { default: HomePage } = await import("../(protected)/page");

    // Act
    const result = await HomePage();

    // Assert
    expect(result).toBeTruthy();
  });

  it("renderiza correctamente con lista de tareas vacía", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1", email: "user@example.com" } } });
    mockFrom.mockReturnValue(makeTodosChain([]));
    const { default: HomePage } = await import("../(protected)/page");

    // Act
    const result = await HomePage();

    // Assert
    expect(result).toBeTruthy();
  });
});

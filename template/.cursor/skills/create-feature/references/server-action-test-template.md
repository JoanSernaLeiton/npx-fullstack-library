# Server Action Testing Pattern

Test Server Actions by mocking `createClient`, asserting on the returned `ActionResult`, and verifying side effects.

```typescript
import { vi, it, expect, describe } from "vitest";
import { myAction } from "@/features/example/actions/my.action";

vi.mock("@/shared/lib/supabase/server", () => ({
  createClient: vi.fn(),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

describe("myAction", () => {
  it("returns error when user is not authenticated", async () => {
    // Arrange
    const mockSupabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) },
    };
    vi.mocked(createClient).mockResolvedValue(mockSupabase as never);
    const formData = new FormData();

    // Act
    const result = await myAction(formData);

    // Assert
    expect(result).toEqual({ status: "error", message: "No autenticado" });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("returns success and revalidates on valid input", async () => {
    // Arrange
    const mockUser = { id: "user-1" };
    const mockSupabase = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: mockUser } }) },
      from: vi.fn().mockReturnThis(),
      insert: vi.fn().mockResolvedValue({ error: null }),
    };
    vi.mocked(createClient).mockResolvedValue(mockSupabase as never);
    const formData = new FormData();
    formData.set("name", "Test Item");

    // Act
    const result = await myAction(formData);

    // Assert
    expect(result).toEqual({ status: "success", message: expect.any(String) });
    expect(revalidatePath).toHaveBeenCalledWith("/");
  });
});
```

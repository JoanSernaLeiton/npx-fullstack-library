import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

import LoginPage from "../(auth)/login/page";

vi.mock("@/features/auth/components/login-form", () => ({
  LoginForm: () => <div data-testid="login-form" />,
}));

describe("LoginPage", () => {
  it("renders the welcome heading", () => {
    // Arrange + Act
    render(<LoginPage />);

    // Assert
    expect(screen.getByText(/welcome back/i)).toBeInTheDocument();
  });

  it("renders the LoginForm component", () => {
    // Arrange + Act
    render(<LoginPage />);

    // Assert
    expect(screen.getByTestId("login-form")).toBeInTheDocument();
  });

  it("renders the sign-in description", () => {
    // Arrange + Act
    render(<LoginPage />);

    // Assert
    expect(screen.getByText(/sign in to your account/i)).toBeInTheDocument();
  });
});

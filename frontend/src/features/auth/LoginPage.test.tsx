import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { jsonResponse, mockApi, renderApp } from "../../test/utils";

describe("app sign in", () => {
  it("asks for email and password, then opens the app after sign in", async () => {
    const fetchMock = mockApi({
      "GET /session": () => jsonResponse({ detail: "Please sign in." }, 401),
      "POST /login": () => jsonResponse({ authenticated: true, expires_in: 28_800 }),
    });
    renderApp("/", false);

    const user = userEvent.setup();
    await user.type(await screen.findByLabelText("Email"), "employee@example.com");
    await user.type(screen.getByLabelText("Password"), "correct-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByLabelText("Your question")).toBeInTheDocument();
    expect(fetchMock.mock.calls.find(([url]) => url === "/api/login")?.[1]?.body).toBe(
      JSON.stringify({ email: "employee@example.com", password: "correct-password" }),
    );
  });

  it("shows a sign-in error for invalid credentials", async () => {
    mockApi({
      "GET /session": () => jsonResponse({ detail: "Please sign in." }, 401),
      "POST /login": () => jsonResponse({ detail: "Incorrect email or password." }, 401),
    });
    renderApp("/", false);

    const user = userEvent.setup();
    await user.type(await screen.findByLabelText("Email"), "employee@example.com");
    await user.type(screen.getByLabelText("Password"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Incorrect email or password.");
  });

  it("returns to the login page after signing out", async () => {
    mockApi({
      "POST /logout": () => new Response(null, { status: 204 }),
    });
    renderApp();

    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Log out of app" }));

    expect(await screen.findByLabelText("Email")).toBeInTheDocument();
  });
});

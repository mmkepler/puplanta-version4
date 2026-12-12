import { describe, it, vi, expect} from "vitest";
import { render, screen} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Nav from "./Nav.tsx";


const mocks = vi.hoisted(() => ({
  session: null as { user: { id: string } } | null,
}));

vi.mock("../lib/context/AuthContext.jsx", () => ({
  userAuth: () => ({
    session: mocks.session,
    userData: null,
    getUserData: vi.fn(),
  }),
}));

describe("When session is invalid, sign in is visible", () => {
  it("nav shows sign in", () => {
    mocks.session = null;

    render(<MemoryRouter><Nav/></MemoryRouter>);

    expect(screen.getByRole("link", {name: /sign in/i})).not.toBeNull()
  })
});

describe("When the session is valid, account and sign out are visible", () => {
  it("Nav shows account and sign out", () => {
    mocks.session = {user:{id: "56566556"}};

    render(<MemoryRouter><Nav/></MemoryRouter>);

    expect(screen.getByRole("link", {name: /Account/i})).not.toBeNull();
    expect(screen.getByRole("button", {name: /Sign Out/i})).not.toBeNull();
  })
});
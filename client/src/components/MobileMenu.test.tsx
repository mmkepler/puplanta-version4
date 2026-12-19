import { describe, it, vi, expect, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import MobileMenu from "./MobileMenu.tsx";

const authMocks = vi.hoisted(() => ({
  session: null as any,
  signOut: vi.fn(),
}));

vi.mock("../lib/context/AuthContext.jsx", () => ({
  userAuth: () => ({
    session: authMocks.session,
    signUpUser: authMocks.signOut,
  }),
}));

afterEach(() => {
  cleanup();
  authMocks.session = null;
});

describe("Tests for Mobile Menu", () => {

  it("signed in user sees account and signout on nav", () => {
    authMocks.session = {user: {id: "user-1"}};
    const onCloseMenu = vi.fn();
    
    render(
    <MemoryRouter initialEntries={["/about"]}>
      <Routes>
        <Route path="/about" element={<MobileMenu onCloseMenu={onCloseMenu}/>}/>
        <Route path="/account" element={<p>Account Page</p>} />
      </Routes>
    </MemoryRouter>
  );

    screen.getByText(/Account/i);
    screen.getByText(/Sign Out/i);
    expect(screen.queryByRole("link", {name: "Sign In"})).toBeNull();

    fireEvent.click(screen.getByText(/Account/i));
    expect(screen.queryByText(/Account Page/i)).toBeTruthy();

  });

  it("signed out user sees sign in on nav, not account or sign out, can click link and go to Sign In Page", () => {
    render(
    <MemoryRouter initialEntries={["/nav"]}>
      <Routes>
        <Route path="/nav" element={<MobileMenu onCloseMenu={vi.fn()} />} />
        <Route path="/signin" element={<p>Sign In Page</p>} />
      </Routes>
    </MemoryRouter>);
    screen.getByText(/Sign In/i);
    expect(screen.queryByRole("link", {name: "Account"})).toBeNull();
    expect(screen.queryByRole("link", {name: "Sign Out"})).toBeNull();

    fireEvent.click(screen.getByText(/Sign In/i))
    expect(screen.queryByText(/Sign In Page/i)).toBeTruthy();
  });

  it("About link takes you to About Page", () => {
    render(
    <MemoryRouter initialEntries={["/nav"]}>
      <Routes>
        <Route path="/nav" element={<MobileMenu onCloseMenu={vi.fn()} />} />
        <Route path="/about" element={<p>About Page</p>} />
      </Routes>
    </MemoryRouter>);

    fireEvent.click(screen.getByText(/About/i));

    expect(screen.queryByText(/About Page/i)).toBeTruthy();
  });

  it("Parks link takes you to Parks Page", () => {
    render(
    <MemoryRouter initialEntries={["/nav"]}>
      <Routes>
        <Route path="/nav" element={<MobileMenu onCloseMenu={vi.fn()} />} />
        <Route path="/parks" element={<p>Parks Page</p>} />
      </Routes>
    </MemoryRouter>);

    fireEvent.click(screen.getByText(/Parks/i));

    expect(screen.queryByText(/Parks Page/i)).toBeTruthy();
  });

  it("Stores link takes you to Stores Page", () => {
    render(
    <MemoryRouter initialEntries={["/nav"]}>
      <Routes>
        <Route path="/nav" element={<MobileMenu onCloseMenu={vi.fn()} />} />
        <Route path="/stores" element={<p>Stores Page</p>} />
      </Routes>
    </MemoryRouter>);

    fireEvent.click(screen.getByText(/Stores/i));

    expect(screen.queryByText(/Stores Page/i)).toBeTruthy(); 
  });


});
import { describe, it, vi, expect, beforeEach, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Validate from "./Validate.tsx";

const authMocks = vi.hoisted(() => ({
  session: { user: { id: "user-1" } },
  loading: false,
  onAuthStateChange: vi.fn(),
}));

vi.mock("../lib/context/AuthContext.jsx", () => ({
  userAuth: () => ({
    session: { user: { id: "user-1" } },
    loading: authMocks.loading,
    onAuthStateChange: authMocks.onAuthStateChange,
  }),
}));

beforeEach(() => {
  authMocks.loading = false;
});

afterEach(() => {
  cleanup();
});

describe("Validation Page Tests", () => {

  it("page renders", async () => {
    const container = render(<MemoryRouter><Validate/></MemoryRouter>);

    await screen.findByText(/Please wait while we validate your link/i);
  });

  it("page renders", async () => {
    authMocks.loading = true;
    const {container} = render(<MemoryRouter><Validate/></MemoryRouter>);
    const loader = container.querySelector<HTMLDivElement>("#animation");

    if(!loader){
      throw new Error("Loader missing");
    }

    expect(loader).toBeTruthy();
  });

  it("When not loading the loader doesn't show", () => {
    const {container} = render(<MemoryRouter><Validate/></MemoryRouter>);
    expect(container.querySelector("#animation")).toBeNull();

  });

  it("After loading finished, link for redirection shown", () => {
    const {container} = render(<MemoryRouter><Validate/></MemoryRouter>);
    expect(container.querySelector("#in-case")).toBeTruthy();
  });

  it("Successsful Auth Check and redirect", async () => {
    authMocks.session = { user: { id: "user-1" } };
    const unsubscribe = vi.fn();
    let authCallback:
      | ((event: string, session: unknown) => void)
      | undefined;

    const onAuthStateChange = vi.fn((callback) => {
      authCallback = callback;
      return { data: { subscription: { unsubscribe } } };
    });

    const {container} = render(
    <MemoryRouter initialEntries={["/validate"]}>
      <Routes>
        <Route path="/validate" element={<Validate/>}/>
        <Route path="/password-change" element={<p>Password Change Page</p>}/>
      </Routes>
    </MemoryRouter>);

  authCallback?.("PASSWORD_RECOVERY", authMocks.session);
    await screen.findByText(/Password Change Page/i)
  });

  it("Failure in Auth Check does not redirect", async () => {
    const unsubscribe = vi.fn();
    let authCallback:
      | ((event: string, session: unknown) => void)
      | undefined;

    const onAuthStateChange = vi.fn((callback) => {
      authCallback = callback;
      return { data: { subscription: { unsubscribe } } };
    });

    const {container} = render(
    <MemoryRouter initialEntries={["/validate"]}>
      <Routes>
        <Route path="/validate" element={<Validate/>}/>
        <Route path="/password-change" element={<p>Password Change Page</p>}/>
      </Routes>
    </MemoryRouter>);

    authCallback?.("PASSWORD_RECOVERY", null);
    await waitFor(() => {
      expect(screen.getByRole("heading", {
          name: "Please wait while we validate your link",})
      ).toBeTruthy();
      expect(screen.queryByText(/Password Change Page/i)).toBeNull();
    });
  });

  it("You can click on the link to the password change page", async () => {
    const {container} = render(
    <MemoryRouter initialEntries={["/validate"]}>
      <Routes>
        <Route path="/validate" element={<Validate/>}/>
        <Route path="/password-change" element={<p>Password Change Page</p>}/>
      </Routes>
    </MemoryRouter>);
    const changeLink = container.querySelector<HTMLLinkElement>("#in-case");

    if(!changeLink){
      throw new Error("Link missing");
    }

    fireEvent.click(changeLink)
    await waitFor(() => {
      expect(screen.findByText(/Password Change Page/i)).toBeTruthy();
    });
  });

});

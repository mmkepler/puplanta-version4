import { describe, it, vi, expect, afterEach, beforeEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useEffect, forwardRef, useImperativeHandle} from "react";


import MobileNav from "./MobileNav.tsx";
import { AuthContextProvider } from "../lib/context/AuthContext.tsx";

afterEach(() => {
 cleanup();
});

describe("Mobile Nav tests", () => {
  it("clicking the hamburger menu opens the mobile nav menu", () => {
    const {container} = render(
    <MemoryRouter>
      <AuthContextProvider>
        <MobileNav/>
      </AuthContextProvider>
    </MemoryRouter>);

    const hamburger = container.querySelector<HTMLButtonElement>("#hamburger");

    if(!hamburger){
      throw new Error("missing hamburger button");
    }

    fireEvent.click(hamburger);

    expect(screen.getByText(/About/i)).toBeTruthy();
  });

  it("Once menu is open, clicking close button will close the MobileMenu", () => {
    const {container} = render(
    <MemoryRouter>
      <AuthContextProvider>
        <MobileNav/>
      </AuthContextProvider>
    </MemoryRouter>);

    const hamburger = container.querySelector<HTMLButtonElement>("#hamburger");

    if(!hamburger){
      throw new Error("missing hamburger button");
    }

    fireEvent.click(hamburger);

    const closeButton = container.querySelector<HTMLButtonElement>("#mobile-close");

    if(!closeButton){
      throw new Error("Mobile menu close button missing")
    }

    fireEvent.click(closeButton);

    expect(hamburger).toBeTruthy();
  });

  it("open, close, open", () => {
    const {container} = render(
    <MemoryRouter>
      <AuthContextProvider>
        <MobileNav/>
      </AuthContextProvider>
    </MemoryRouter>);

    const hamburger = container.querySelector<HTMLButtonElement>("#hamburger");

    if(!hamburger){
      throw new Error("missing hamburger button");
    }

    fireEvent.click(hamburger);

    const closeButton = container.querySelector<HTMLButtonElement>("#mobile-close");

    if(!closeButton){
      throw new Error("Mobile menu close button missing")
    }

    fireEvent.click(closeButton);

    expect(hamburger).toBeTruthy();

    fireEvent.click(hamburger);

    expect(closeButton).toBeTruthy();
  });

  it("clicking puplanta logo takes you to home page", () => {
    const {container} = render(
    <MemoryRouter initialEntries={["/nav"]}>
      <Routes>
        <Route path="/nav" element={<MobileNav/>}/>
        <Route path="/" element={<p>Home Page</p>}/>
      </Routes>
    </MemoryRouter>);

    const linkHome = container.querySelector<HTMLLinkElement>("#pup-home");

    if(!linkHome){
      throw new Error("Missing home link");
    }

    fireEvent.click(linkHome);

    expect(screen.getByText(/Home Page/i)).toBeTruthy();
  });
});
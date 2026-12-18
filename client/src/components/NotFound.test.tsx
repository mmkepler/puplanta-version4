import { describe, it, vi, expect, beforeEach, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import NotFound from "./NotFound.tsx";

afterEach(() => {
  cleanup();
});

describe("Tests for Not Found page", () => {
  it("Page renders and link home works", async () => {
    const {container} = render(
    <MemoryRouter initialEntries={["/notfoundpath"]}>
      <Routes>
      <Route path="/notfoundpath" element={<NotFound/>} /> 
      <Route path="/" element={"<p>Home Page<p/>"}/>
      </Routes>
    </MemoryRouter>);

    const linkHome = container.querySelector<HTMLLinkElement>(".missing-info");
    if(!linkHome){
      throw new Error("Missing Link")
    }
    
    expect(screen.getByText(/Not Found 404!/i));

    fireEvent.click(linkHome);

    waitFor(() => {
      expect(screen.getByText(/Home Page/i)).toBeTruthy();
    })

  });

  

});
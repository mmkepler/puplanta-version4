import { describe, it, vi, expect, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import About from "./About.tsx";

afterEach(() => {
  cleanup();
});

describe("About page tests", () => {
  it("The page renders", () => {
    const {container} = render(<About/>);
    expect(screen.findByText(/Welcome to Puplanta!/i)).toBeTruthy();
  });

  it("Slide show and controls render", () => {
    const {container} = render(<About/>);
    const slideshow = container.querySelector<HTMLDivElement>("#slider-container");
    const controls = container.querySelector<HTMLDivElement>("#controls");
    if(!slideshow || !controls){
      throw new Error("Slider or controls missing")
    }
    expect(slideshow).toBeTruthy();
    expect(controls).toBeTruthy();
  });

  it("Pusing buttons changes image", () => {
    const {container} = render(<About/>);
    const next = container.querySelector<HTMLButtonElement>(".next");
    const previous = container.querySelector<HTMLButtonElement>(".previous")
    const slides = container.querySelectorAll<HTMLElement>(".slide-content");
    const firstSlide = slides.item(0);
    const secondSlide = slides.item(1);

    if(!next || !previous || slides.length < 2){
      throw new Error("missing next button or slides")
    }
     
    
    expect(firstSlide.style.display).toBe("block");
    //test next button
    fireEvent.click(next)
    expect(firstSlide.style.display).toBe("none");
    expect(secondSlide.style.display).toBe("block");
    //test previous button
    fireEvent.click(previous);
    expect(firstSlide.style.display).toBe("block");
    expect(secondSlide.style.display).toBe("none");

  })

})
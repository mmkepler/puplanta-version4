import { describe, it, vi, expect, afterEach, beforeEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useEffect, forwardRef, useImperativeHandle} from "react";
import Park from "./Park.tsx";

const mockRequest = vi.hoisted(() => vi.fn());

const authMocks = vi.hoisted(() => ({
  session: { user: { id: "user-1" } } as any,
}));

//mock session/authContext
vi.mock("../lib/context/AuthContext.jsx", () => ({
  userAuth: () => authMocks,
}));

//mock supabase
vi.mock("../lib/supabase.js", () => ({
  default: {
    from: () => ({
      select: () => ({ eq: () => ({ single: mockRequest }) }),
    }),
  },
}));

vi.mock("./Modal.jsx", () => ({
  default: ({ onClose, data }: any) => (
    <div data-testid="modal">
      <p>{data.title}</p>
      <button onClick={onClose}>close modal</button>
    </div>
  ),
}));

vi.mock("./Loader.tsx", () => ({
  default: () => <div data-testid="loader" />,
}));

vi.mock("./Error.tsx", () => ({
  default: () => <div data-testid="error" />,
}));

//fake park data
const examplePark = {
  id: 1,
  uuid: "abc-123",
  slug: "example-park",
  title: "Example Park",
  image: "https://example.com/park.jpg",
  address: "123 Park Lane, Springfield, CO 81073",
  website: "https://example.com/park",
  google: "https://maps.example.com/park",
  votes: { up: 5, down: 2 },
};

afterEach(() => {
    cleanup();
    mockRequest.mockReset();
  });

  beforeEach(() => {
  authMocks.session = { user: { id: "user-1" } }; // logged in by default
});
/*Stop putting elements into variables unless you have to because it seems to cause issues later */


describe("Park Tests", () => {
  
  it("Page displays title, image, address, website, directions, ratings, and vote button", async () => {
    mockRequest.mockResolvedValueOnce({data: examplePark, error: null})
    const {container} = render(
      <MemoryRouter initialEntries={["/parks/exmple-park"]}>
      <Routes>
        <Route path="/parks/:id" element={<Park/>}></Route>
      </Routes>
      </MemoryRouter>);
      
    //checks for image load
 const parkImage = await screen.findByAltText("image of Example Park");
  fireEvent.load(parkImage);

  // title
  await screen.findByRole("heading", {name: "Example Park"});

  // image
  expect(parkImage.getAttribute("src")).toBe("https://example.com/park.jpg");

  // address
  const parkAddress = container.querySelector<HTMLElement>("#park-address");
  if(!parkAddress){
    throw new Error("Missing address.");
  }
  expect(parkAddress.textContent).toMatch(/123 Park Lane,\s*Springfield, CO 81073/);

  // ratings
  screen.getByText("paws up 5");
  screen.getByText("paws down 2");

  // vote button
  screen.getByRole("button", {name: /vote on this park/i});

  });

  it("A successful checkSession opens the modal", async () => {
    mockRequest.mockResolvedValueOnce({data: examplePark, error: null });

    const {container} = render(
      <MemoryRouter initialEntries={["/parks/exmple-park"]}>
      <Routes>
        <Route path="/parks/:id" element={<Park/>}></Route>
      </Routes>
      </MemoryRouter>);

      //shows the page has loaded since I have loader showing until image is loaded
      const parkImage = await screen.findByAltText("image of Example Park");
      fireEvent.load(parkImage);

      await screen.findByRole("heading", {name: "Example Park"});
      const voteButton = container.querySelector<HTMLButtonElement>("#park-vote-button");

      if(!voteButton){
        throw new Error("vote button missing")
      }

      fireEvent.click(voteButton);

      //does modal show
      screen.getByTestId("modal");
  });

 it("A failed session check navigates user to sign in page", async () => {
    mockRequest.mockResolvedValueOnce({data: examplePark, error: null });
    authMocks.session = null;

    const {container} = render(
      <MemoryRouter initialEntries={["/parks/exmple-park"]}>
      <Routes>
        <Route path="/signin" element={<p>Sign In Page</p>}></Route>
        <Route path="/parks/:id" element={<Park/>}></Route>
      </Routes>
      </MemoryRouter>);

      //shows the image has loaded 
      const parkImage = await screen.findByAltText("image of Example Park");
      fireEvent.load(parkImage);

      await screen.findByRole("heading", { name: "Example Park" });

      const voteButton = container.querySelector<HTMLButtonElement>("#park-vote-button");

      if(!voteButton){
        throw new Error("Missing button");
      }

      fireEvent.click(voteButton);

      await screen.findByText(/Sign In Page/i);
  });

   it("Loader shows on page render", () => {
    mockRequest.mockResolvedValueOnce({data: examplePark, error: null });

    const {container} = render(
      <MemoryRouter initialEntries={["/parks/exmple-park"]}>
      <Routes>
        <Route path="/parks/:id" element={<Park/>}></Route>
      </Routes>
      </MemoryRouter>);

      screen.getByTestId("loader");
      expect(container.querySelector("#ratings")).toBeNull();
      expect(container.querySelector("#park-vote-button")).toBeNull();
  });

  it("If image is null, there is an image fall back", async () => {
    mockRequest.mockResolvedValueOnce({
      data: {...examplePark, image: null},
      error: null
    });

    const {container} = render(
      <MemoryRouter initialEntries={["/parks/exmple-park"]}>
      <Routes>
        <Route path="/parks/:id" element={<Park/>}></Route>
      </Routes>
      </MemoryRouter>);

      //shows the image has loaded 
      const parkImage = await screen.findByAltText(/image unavailable/i);
      fireEvent.load(parkImage);

      //wair for load
      await screen.findByRole("heading", {name: "Example Park"});

      //fallback image
      screen.getByAltText(/a white fluffy dog chewing a bone with the text overlayed: image unavailable./i);  
      expect(screen.queryByAltText("image of Example Park")).toBeNull();
  });

  it("An error is displayed if there is an error from the supabase request", async () => {
    mockRequest.mockResolvedValueOnce({
      data: null,
      error: {message: "error requesting"},
    });

     render(
      <MemoryRouter initialEntries={["/parks/exmple-park"]}>
      <Routes>
        <Route path="/parks/:id" element={<Park/>}></Route>
      </Routes>
      </MemoryRouter>);
 
      await screen.findByTestId("error");
  });

})
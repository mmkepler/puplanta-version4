import { describe, it, vi, expect, afterEach, beforeEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Store from "./Store.tsx";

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

//fake store data
const exampleStore = {
  id: 1,
  uuid: "abc-123",
  slug: "example-store",
  title: "Example Store",
  image: "https://example.com/store.jpg",
  address: "123 Park Lane, Springfield, CO 81073",
  website: "https://example.com/store",
  google: "https://maps.example.com/store",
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


describe("Sotre Tests", () => {
  
  it("Page displays title, image, address, website, directions, ratings, and vote button", async () => {
    mockRequest.mockResolvedValueOnce({data: exampleStore, error: null})
    const {container} = render(
      <MemoryRouter initialEntries={["/stores/exmple-store"]}>
      <Routes>
        <Route path="/stores/:id" element={<Store/>}></Route>
      </Routes>
      </MemoryRouter>);
      
    //checks for image load
 const storeImage = await screen.findByAltText("image of Example Store");
  fireEvent.load(storeImage);

  // title
  await screen.findByRole("heading", {name: "Example Store"});

  // image
  expect(storeImage.getAttribute("src")).toBe("https://example.com/store.jpg");

  // address
  const storeAddress = container.querySelector<HTMLElement>("#park-address");
  if(!storeAddress){
    throw new Error("Missing address.");
  }
  expect(storeAddress.textContent).toMatch(/123 Park Lane,\s*Springfield, CO 81073/);

  // ratings
  screen.getByText("paws up 5");
  screen.getByText("paws down 2");

  // vote button
  screen.getByRole("button", {name: /vote on this store/i});

  });

  it("A successful checkSession opens the modal", async () => {
    mockRequest.mockResolvedValueOnce({data: exampleStore, error: null });

    const {container} = render(
      <MemoryRouter initialEntries={["/stores/exmple-store"]}>
      <Routes>
        <Route path="/stores/:id" element={<Store/>}></Route>
      </Routes>
      </MemoryRouter>);

      //shows the page has loaded since I have loader showing until image is loaded
      const storeImage = await screen.findByAltText("image of Example Store");
      fireEvent.load(storeImage);

      await screen.findByRole("heading", {name: "Example Store"});
      const voteButton = container.querySelector<HTMLButtonElement>("#park-vote-button");

      if(!voteButton){
        throw new Error("vote button missing")
      }

      fireEvent.click(voteButton);

      //does modal show
      screen.getByTestId("modal");
  });

 it("A failed session check navigates user to sign in page", async () => {
    mockRequest.mockResolvedValueOnce({data: exampleStore, error: null });
    authMocks.session = null;

    const {container} = render(
      <MemoryRouter initialEntries={["/stores/exmple-store"]}>
      <Routes>
        <Route path="/signin" element={<p>Sign In Page</p>}></Route>
        <Route path="/stores/:id" element={<Store/>}></Route>
      </Routes>
      </MemoryRouter>);

      //shows the image has loaded 
      const storeImage = await screen.findByAltText("image of Example Store");
      fireEvent.load(storeImage);

      await screen.findByRole("heading", { name: "Example Store" });

      const voteButton = container.querySelector<HTMLButtonElement>("#park-vote-button");

      if(!voteButton){
        throw new Error("Missing button");
      }

      fireEvent.click(voteButton);

      await screen.findByText(/Sign In Page/i);
  });

   it("Loader shows on page render", () => {
    mockRequest.mockResolvedValueOnce({data: exampleStore, error: null });

    const {container} = render(
      <MemoryRouter initialEntries={["/stores/exmple-store"]}>
      <Routes>
        <Route path="/stores/:id" element={<Store/>}></Route>
      </Routes>
      </MemoryRouter>);

      screen.getByTestId("loader");
      expect(container.querySelector("#ratings")).toBeNull();
      expect(container.querySelector("#park-vote-button")).toBeNull();
  });

  it("If image is null, there is an image fall back", async () => {
    mockRequest.mockResolvedValueOnce({
      data: {...exampleStore, image: null},
      error: null
    });

    const {container} = render(
      <MemoryRouter initialEntries={["/stores/exmple-store"]}>
      <Routes>
        <Route path="/stores/:id" element={<Store/>}></Route>
      </Routes>
      </MemoryRouter>);

      //shows the image has loaded 
      const storeImage = await screen.findByAltText(/image unavailable/i);
      fireEvent.load(storeImage);

      //wair for load
      await screen.findByRole("heading", {name: "Example Store"});

      //fallback image
      screen.getByAltText(/a white fluffy dog chewing a bone with the text overlayed: image unavailable./i);  
      expect(screen.queryByAltText("image of Example Store")).toBeNull();
  });

  it("An error is displayed if there is an error from the supabase request", async () => {
    mockRequest.mockResolvedValueOnce({
      data: null,
      error: {message: "error requesting"},
    });

     render(
      <MemoryRouter initialEntries={["/stores/exmple-store"]}>
      <Routes>
        <Route path="/stores/:id" element={<Store/>}></Route>
      </Routes>
      </MemoryRouter>);
 
      await screen.findByTestId("error");
  });

})
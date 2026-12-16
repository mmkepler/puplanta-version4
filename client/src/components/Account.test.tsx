import { describe, it, vi, expect, afterEach, beforeEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useEffect, forwardRef, useImperativeHandle} from "react";
import defaultAvatar from "../assets/default_avatar.png";
import loadingAvatar from "../assets/loading_avatar.png";
import Account  from "./Account.tsx";
import Home from "./Home.tsx";
import PrivateRoute from "../lib/ProtectedRoute.tsx";

const authMocks = vi.hoisted(() => ({
  session: { user: { id: "user-1", email: "person@example.com" } },
  username: "Person",
  userData: { email: "person@example.com", parks: ["a"], stores: ["b", "c"] },
  signOut: vi.fn(),
  getUserData: vi.fn(),
  uploadImage: vi.fn(),
  reqImageURL: vi.fn(),
  deleteUser: vi.fn(),
}));

vi.mock("../lib/context/AuthContext.jsx", () => ({
  userAuth: () => authMocks,
}));

beforeEach(() => {
  vi.resetAllMocks();
  authMocks.signOut.mockResolvedValue({ success: true });
  authMocks.getUserData.mockResolvedValue({ success: true });
  authMocks.uploadImage.mockResolvedValue({ success: true });
  authMocks.reqImageURL.mockResolvedValue("https://example.com/photo.png");
  authMocks.deleteUser.mockResolvedValue({ success: true });
});

describe("Account tests", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    authMocks.reqImageURL.mockResolvedValue("https://example.com/photo.png");
    authMocks.uploadImage.mockResolvedValue({ success: true });
    authMocks.deleteUser.mockResolvedValue({ success: true });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks(); // undoes the window.confirm fake
  });

  it("Shows username, email and vote counts. Shows park/store for single location vote", () => {
    render(<MemoryRouter><Account/></MemoryRouter>);
    screen.getByText("Person");
    screen.getByText("person@example.com");
    screen.getByText("1 park");
    screen.getByText("2 stores");
  });

  it("Calls getUserData with user's id", async () => {
    render(<MemoryRouter><Account/></MemoryRouter>);

    await waitFor(() => {
      expect(authMocks.getUserData).toHaveBeenCalledWith("user-1");
    });
  });

  it("loads default avatar if there is not an image in storage, shows loading when loading", async () => {
    authMocks.reqImageURL.mockResolvedValueOnce(null);

    const {container} = render(<MemoryRouter><Account/></MemoryRouter>);
    const img = container.querySelector<HTMLImageElement>(".pfp-image");

    expect(img?.getAttribute("src")).toBe(loadingAvatar);

    await waitFor(() => {
      expect(img?.getAttribute("src")).toBe(defaultAvatar);
    })
  });

  it("If there is no session, user is redirected to sign in page", async () => {
    const original = authMocks.session;
  authMocks.session = null as any;

  render(
    <MemoryRouter initialEntries={["/account"]}>
      <Routes>
        <Route path="/account" element={<PrivateRoute><Account/></PrivateRoute>} />
        <Route path="/signin" element={<p>Sign In Page</p>} />
      </Routes>
    </MemoryRouter>
  );

  //is redirected to Sign In page
  await screen.findByText("Sign In Page");
  //doesn't render account page
  expect(screen.queryByText("Account Info")).toBeNull(); 

  authMocks.session = original; 
  });

  it("pushing + button opens file window", () => {
    const {container} = render(<MemoryRouter><Account/></MemoryRouter>)
    const button = container.querySelector<HTMLButtonElement>(".pfp-btn");
    const input = container.querySelector<HTMLInputElement>("#pfp-input");
    
    if(!button || !input){
      throw new Error("missing image choice button or input");
    }

    //can't test browser opening window, so checked that 
    const clickSpy = vi.spyOn(input, "click");

    fireEvent.click(button);

    expect(clickSpy).toHaveBeenCalled();

  })

  it("shows new picture after successful upload", async () => {
    authMocks.reqImageURL.mockResolvedValueOnce("https://example.com/old.png").mockResolvedValueOnce("https://example.com/new.png");
    authMocks.uploadImage.mockResolvedValueOnce({success: true});

    const {container} = render(<MemoryRouter><Account/></MemoryRouter>)
    const button = container.querySelector<HTMLButtonElement>(".pfp-btn");
    const input = container.querySelector<HTMLInputElement>("#pfp-input");
    const img = container.querySelector<HTMLImageElement>(".pfp-image");

    if(!img || !input || !button){
      throw new Error("missing variable");
    }
    await waitFor(() => {
      expect(img.getAttribute("src")).toBe("https://example.com/old.png");
    });

    //have to make file so it can be a fake upload
    const file = new File(["fake image"], "me.png", { type: "image/png" });
    fireEvent.change(input, {target: {files: [file]}});

    expect(authMocks.uploadImage).toHaveBeenCalledWith("user-1", file);

    await waitFor(() => {
      expect(img.getAttribute("src")).toContain("https://example.com/new.png");
    });
    

  });

  it("A file larger than 5MB will be rejected", async () => {
    const {container} = render(<MemoryRouter><Account/></MemoryRouter>)
    const input = container.querySelector<HTMLInputElement>("#pfp-input");
    
    
    if(!input){
      throw new Error("missing input variable");
    }

     const file = new File(["fake image"], "me.png", { type: "image/png" });
     Object.defineProperty(file, "size", {value: 6 * 1024 * 1024});
     

      fireEvent.change(input, {target: {files: [file]}});

      const alert = await screen.findByRole("alert");

      await waitFor(() => {
        expect(alert.textContent).toMatch(/File exceeds the max limit of 5MB. Please choose another/i)
      })
  });

  it("A failed image upload will show an error message", async () => {
    authMocks.reqImageURL.mockResolvedValueOnce("https://example.com/old.png").mockResolvedValueOnce("https://example.com/new.png");
    authMocks.uploadImage.mockResolvedValueOnce({success: false});

    const {container} = render(<MemoryRouter><Account/></MemoryRouter>)
    const button = container.querySelector<HTMLButtonElement>(".pfp-btn");
    const input = container.querySelector<HTMLInputElement>("#pfp-input");
    const img = container.querySelector<HTMLImageElement>(".pfp-image");

    if(!img || !input || !button){
      throw new Error("missing variable");
    }
    await waitFor(() => {
      expect(img.getAttribute("src")).toBe("https://example.com/old.png");
    });

    //have to make file so it can be a fake upload
    const file = new File(["fake image"], "me.png", { type: "image/png" });
    fireEvent.change(input, {target: {files: [file]}});

    const alert = await screen.findByRole("alert");

    expect(authMocks.uploadImage).toHaveBeenCalledWith("user-1", file);

    await waitFor(() => {
      expect(alert.textContent).toMatch("Unable to upload profile image.")
    });
  });

  it("When image is uploading the selector button is diabled", async () => {
    authMocks.reqImageURL.mockResolvedValueOnce("https://example.com/old.png").mockResolvedValueOnce("https://example.com/new.png");
    authMocks.uploadImage.mockResolvedValueOnce({success: true});

    const {container} = render(<MemoryRouter><Account/></MemoryRouter>)
    const button = container.querySelector<HTMLButtonElement>(".pfp-btn");
    const input = container.querySelector<HTMLInputElement>("#pfp-input");
    const img = container.querySelector<HTMLImageElement>(".pfp-image");

    if(!img || !input || !button){
      throw new Error("missing variable");
    }

    //have to make file so it can be a fake upload
    const file = new File(["fake image"], "me.png", { type: "image/png" });
    fireEvent.change(input, {target: {files: [file]}});

    expect(button.disabled).toBe(true);
  });

  it("Signing out successfully navigates user to the homepage", async () => {
    authMocks.signOut.mockResolvedValueOnce({success: true});

    const {container} = render(
    <MemoryRouter initialEntries={["/account"]}>
      <Routes>
        <Route path="/account" element={<Account/>}></Route>
        <Route path="/" element={<p>Home Page</p>}></Route>
      </Routes>
    </MemoryRouter>);
    const signOutButton = container.querySelector<HTMLButtonElement>("#acc-signout");

    if(!signOutButton){
      throw new Error("missing signout button on Account Page");
    }

    fireEvent.click(signOutButton);

    await screen.findByText(/Home Page/i);
  });

  it("A signout error displays an error on the page", async () => {
    authMocks.signOut.mockResolvedValueOnce({success: false});

    const {container} = render(
    <MemoryRouter initialEntries={["/account"]}>
      <Routes>
        <Route path="/account" element={<Account/>}></Route>
        <Route path="/" element={<p>Home Page</p>}></Route>
      </Routes>
    </MemoryRouter>);

    const signOutButton = container.querySelector<HTMLButtonElement>("#acc-signout");

    if(!signOutButton){
      throw new Error("missing signout button on Account Page");
    }

    fireEvent.click(signOutButton);

    const alert = await screen.findByRole("alert");
    
    expect(alert.textContent).toMatch(/There was an erorr signing out. Please try again./i);
  });

  it("On pushing the delete user button, a confirmation window pops up and closing it deletes nothing", () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(false);

    const {container} = render(
    <MemoryRouter initialEntries={["/account"]}>
      <Routes>
        <Route path="account" element={<Account/>}></Route>
        <Route path="/" element={<p>Home Page</p>}></Route>
      </Routes>
    </MemoryRouter>)

    const deleteButton = container.querySelector<HTMLButtonElement>("#del-user");

    if(!deleteButton){
      throw new Error("Delete button is missing")
    }

    fireEvent.click(deleteButton);
    expect(screen.findByText(/Are you sure you want to delete your account? This cannot be undone./i));

    expect(confirmSpy).toHaveBeenCalled();

    expect(authMocks.deleteUser).not.toHaveBeenCalled();

    expect(authMocks.signOut).not.toHaveBeenCalled();

    expect(screen.queryByText("Home Page")).toBeNull();

  });

  it("Confirming delete on the alert window deletes user, signs out and navigates user to home", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
    authMocks.deleteUser.mockResolvedValueOnce({success: true, data: null});
    authMocks.signOut.mockResolvedValueOnce({success: true, data: null});

    const {container} = render(
    <MemoryRouter initialEntries={["/account"]}>
      <Routes>
        <Route path="/account" element={<Account/>}></Route>
        <Route path="/" element={<p>Home Page</p>}></Route>
      </Routes>
    </MemoryRouter>);

    const deleteButton = container.querySelector<HTMLButtonElement>("#del-user");

    if(!deleteButton){
      throw new Error("Missing delete button");
    }

    fireEvent.click(deleteButton);

    await screen.findByText(/Home Page/i);
    expect(authMocks.deleteUser).toHaveBeenCalledWith("user-1");
    expect(authMocks.signOut).toHaveBeenCalled();

  });

  it("A failed delete user keeps the user signed in", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
    authMocks.deleteUser.mockResolvedValueOnce({success: false, data: {}});
    authMocks.signOut.mockResolvedValueOnce({success: false, data: {}});

    const {container} = render(
    <MemoryRouter initialEntries={["/account"]}>
      <Routes>
        <Route path="account" element={<Account/>}></Route>
        <Route path="/" element={<p>Home Page</p>}></Route>
      </Routes>
    </MemoryRouter>);

    const deleteButton = container.querySelector<HTMLButtonElement>("#del-user");

    if(!deleteButton){
      throw new Error("Missing delete button");
    }

    fireEvent.click(deleteButton);

    const alert = await screen.findByRole("alert");

    expect(authMocks.deleteUser).toHaveBeenCalledWith("user-1");
    expect(authMocks.signOut).not.toHaveBeenCalled();
    expect(alert.textContent).toMatch(/Unable to delete account./i);
    
  });

  it("Clicking change password goes to /password-reset", async () => {
    const {container} = render(
    <MemoryRouter initialEntries={["/account"]}>
      <Routes>
        <Route path="/account" element={<Account/>}></Route>
        <Route path="/password-reset" element={<p>Password Reset</p>}></Route>
      </Routes>
    </MemoryRouter>);

    const changePW = container.querySelector<HTMLLinkElement>("#change-pass");

    if(!changePW){
      throw new Error("Missing Change Password link")
    }

    fireEvent.click(changePW);

    await screen.findByText(/Password Reset/i)

  });

  it("Clicking privacy policy link take you to privacy policy", async () => {
    const {container} = render(
    <MemoryRouter initialEntries={["/account"]}>
      <Routes>
        <Route path="/account" element={<Account/>}></Route>
        <Route path="/privacy" element={<p>Privacy Policy Page</p>}></Route>
      </Routes>
    </MemoryRouter>);

    const privacyLink = container.querySelector<HTMLLinkElement>("#privacy-link");

    if(!privacyLink){
      throw new Error("Missing Privacy Link");
    };

    fireEvent.click(privacyLink);

    await screen.findByText(/Privacy Policy Page/i);
  });

  

  

});
import { describe, it, vi, expect, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useEffect, forwardRef, useImperativeHandle} from "react";
import SignUp from "./SignUp.tsx";

const turnstileMock = vi.hoisted(() => ({ loading: false }));

const authMocks = vi.hoisted(() => ({
  signUpUser: vi.fn(),
}));

vi.mock("../lib/context/AuthContext.jsx", () => ({
  userAuth: () => ({
    session: { user: { id: "user-1" } },
    userData: {},
    getUserData: vi.fn(),
    signUpUser: authMocks.signUpUser,
  }),
}));

vi.mock("@marsidev/react-turnstile", () => ({
  Turnstile: forwardRef(({ onSuccess }: any, ref) => {
    useImperativeHandle(ref, () => ({
      getResponse: () => "fake-token", 
      reset: vi.fn(),                  
    }));
    useEffect(() => {
      if (!turnstileMock.loading) onSuccess("fake-token");       
    }, []);
    return <div data-testid="turnstile" />;
  }),
}));

describe("Sign Up tests", () => {
//clean up
  afterEach(() => {
    cleanup();                      
    authMocks.signUpUser.mockReset(); 
    turnstileMock.loading = false;
  });

  it("the turnstile widget renders", async () => {
      render(<MemoryRouter><SignUp/></MemoryRouter>);
      screen.getByTestId("turnstile")
    });

  it("If the email is the wrong format, the browser shows an error and signInUser is not called", () => {
    const {container} = render(<MemoryRouter><SignUp/></MemoryRouter>);
    const userName = container.querySelector<HTMLInputElement>("#username");
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!emailInput || !passwordInput || !submit || !userName){
      throw new Error("missing email, password or submit button");
    }

    fireEvent.change(userName, {target: {value: "Person"}})
    fireEvent.change(emailInput, {target: {value: "not an email"}})
    fireEvent.change(passwordInput, {target: {value: "sfsdfsdfsf"}});
    fireEvent.click(submit);
    expect(emailInput.validity.typeMismatch).toBe(true);
    expect(authMocks.signUpUser).not.toHaveBeenCalled();
    });

  it("If email is empty, thhe browser shows and error and signInUser isn't called", () => {
    const {container} = render(<MemoryRouter><SignUp/></MemoryRouter>);

    const userName = container.querySelector<HTMLInputElement>("#username");
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!emailInput || !passwordInput || !submit || !userName){
      throw new Error("missing email, password or submit button");
    }

    fireEvent.change(userName, {target: {value: "Person"}})
    fireEvent.change(emailInput, {target: {value: ""}});
    fireEvent.change(passwordInput, {target: {value: "sfsdfsdfsf"}});
    fireEvent.click(submit);
    expect(emailInput.validity.valueMissing).toBe(true);
    expect(authMocks.signUpUser).not.toHaveBeenCalled();
  });

  it("If userName is empty, thhe browser shows and error and signInUser isn't called", () => {
    const {container} = render(<MemoryRouter><SignUp/></MemoryRouter>);

    const userName = container.querySelector<HTMLInputElement>("#username");
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!emailInput || !passwordInput || !submit || !userName){
      throw new Error("missing email, password or submit button");
    }

    fireEvent.change(userName, {target: {value: ""}})
    fireEvent.change(emailInput, {target: {value: "person@example.com"}});
    fireEvent.change(passwordInput, {target: {value: "sfsdfsdfsf"}});
    fireEvent.click(submit);
    expect(userName.validity.valueMissing).toBe(true);
    expect(authMocks.signUpUser).not.toHaveBeenCalled();
  });

  it("If the password is empty, the browser shows an error and signIn is not called", () => {
    const {container} = render(<MemoryRouter><SignUp/></MemoryRouter>);
    const userName = container.querySelector<HTMLInputElement>("#username");
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!emailInput || !passwordInput || !submit || !userName){
      throw new Error("missing email, password or submit button");
    }

    fireEvent.change(userName, {target: {value: "Person"}});
    fireEvent.change(emailInput, {target: {value: "person@example.com"}});
    fireEvent.change(passwordInput , {target: {value: ""}});
    fireEvent.click(submit);
    expect(passwordInput.validity.valueMissing).toBe(true);
    expect(authMocks.signUpUser).not.toHaveBeenCalled();
  });

  it("The form can be submitted through keyboard interaction", async () => {
    authMocks.signUpUser.mockResolvedValueOnce({ success: true });

    const {container} = render(<MemoryRouter><SignUp/></MemoryRouter>);
    const userName = container.querySelector<HTMLInputElement>("#username");
    const user = userEvent.setup();
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

      if(!emailInput || !passwordInput || !submit || !userName){
      throw new Error("missing email, password or submit button");
    }
      
      //simulate keyboard interaction
  
    //email
    await user.click(userName);
    await user.keyboard("Person");
    await user.tab();
    await user.keyboard("person@example.com");
    await user.tab();
    //password
    await user.keyboard("sdfsdfsdfd");
    await user.tab();
    //skip the password visiblity toggle
    await user.tab();

    expect(document.activeElement).toBe(submit);

    await user.keyboard("{enter}");
    await waitFor(() => {
        expect(authMocks.signUpUser).toHaveBeenCalledWith("person@example.com", "sdfsdfsdfd", "Person", "fake-token", "");
    });

  });

//signInUser gets called on proper input
  it("Does the signInUser function call on button push with correct input", async () => {
    authMocks.signUpUser.mockResolvedValueOnce({ success: true });

    const {container} = render(<MemoryRouter><SignUp/></MemoryRouter>);
    const userName = container.querySelector<HTMLInputElement>("#username");
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const hp = container.querySelector<HTMLInputElement>("#website");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

      if(!emailInput || !passwordInput || !submit || !hp || !userName){
      throw new Error("missing email, password or submit button");
    }         
    
    fireEvent.change(hp, {target: {value: ""}});
    fireEvent.change(userName, {target: {value: "Person"}})
    fireEvent.change(emailInput, {target: {value: "person@example.com"}});
    fireEvent.change(passwordInput, {target: {value: "sefsdfsdf"}});
    await waitFor(() => {
      expect(submit.disabled).toBe(false);
    });
    submit.click()
    await waitFor(() => {
      expect(authMocks.signUpUser).toHaveBeenCalledWith("person@example.com", "sefsdfsdf", "Person", "fake-token", "")
    });
  });

  it("Does the visibility toggle work", async () => {
    const {container} = render(<MemoryRouter><SignUp/></MemoryRouter>);
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const toggle = container.querySelector<HTMLInputElement>("#visibility");

    if(!passwordInput || !toggle){
      throw new Error("missing email, password or submit button");
    }    

    fireEvent.change(passwordInput, {target: {value: "sdfasdfsadf"}});
    //type password -> type text
    fireEvent.click(toggle);
    expect(passwordInput.type).toBe("text");
    //type text -> type password
    fireEvent.click(toggle);
    expect(passwordInput.type).toBe("password");

  });

  it("failed sign in attempt shows error and clears fields", async () => {
    authMocks.signUpUser.mockResolvedValueOnce({success: false});

    const {container} = render(<MemoryRouter><SignUp/></MemoryRouter>);
    const userName = container.querySelector<HTMLInputElement>("#username");
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

      if(!emailInput || !passwordInput || !submit || !userName){
      throw new Error("missing email, password or submit button");
    }         

    fireEvent.change(userName, {target: {value: "Person"}});
    fireEvent.change(emailInput, {target: {value: "person@example.com"}});
    fireEvent.change(passwordInput, {target: {value: "wrong-password"}});
    fireEvent.click(submit);

    await screen.findByText(/There was an error signing up, please try again./i);
    expect(emailInput.value).toBe("");
    expect(passwordInput.value).toBe("");
  });

  it("A successful signin takes user to check email page", async() => {
    authMocks.signUpUser.mockResolvedValueOnce({success: true});

    const {container} = render(
    <MemoryRouter initialEntries={["/signup"]}>
      <Routes>
        <Route path="/signup" element={<SignUp/>}/>
        <Route path="/checkemail" element={<p>Check Email Page</p>}/>
      </Routes>
    </MemoryRouter>);

    const userName = container.querySelector<HTMLInputElement>("#username");
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');
    const hp = container.querySelector<HTMLInputElement>("#website");

    if(!emailInput || !passwordInput || !submit || !hp || !userName){
      throw new Error("missing email, password, submit, username or honeypot string");
    }   

    fireEvent.change(userName, {target: {value: "Person"}});
    fireEvent.change(emailInput, {target: {value: "person@example.com"}});
    fireEvent.change(passwordInput, {target: {value: "sdfsdfsdf"}});
    fireEvent.change(hp, {target: {value: ""}});
    fireEvent.click(submit);

    await screen.findByText(/Check Email Page/i);
  });

  it("link to Sign Up goes to the proper pages", async () => {
    const {container} = render(
    <MemoryRouter initialEntries={["/signup"]}>
      <Routes>
        <Route path="/signup" element={<SignUp/>}/>
        <Route path="/signin" element={<p>Sign In Page</p>}/>
      </Routes>
    </MemoryRouter>);

    const signin = container.querySelector("#signin-page");

    if(!signin){
      throw new Error("missing links");
    }

    fireEvent.click(signin);
    await screen.findByText(/Sign In Page/i);
      
    });

  it("submit button is disabled while signUpuser is running", async () => {
    authMocks.signUpUser.mockReturnValueOnce(new Promise(() => {}));

    const {container} = render(<MemoryRouter><SignUp/></MemoryRouter>);
    const userName = container.querySelector<HTMLInputElement>("#username");
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

      if(!emailInput || !passwordInput || !submit || !userName){
      throw new Error("missing email, password or submit button")
    }         

    fireEvent.change(userName, {target: {value: "Person"}});
    fireEvent.change(emailInput, {target: {value: "person@example.com"}});
    fireEvent.change(passwordInput, {target: {value: "wrong-password"}});
    fireEvent.click(submit);

    expect(submit.disabled).toBe(true);
    expect(submit.textContent).toBe("Submitting...");

    fireEvent.click(submit);
    expect(authMocks.signUpUser).toHaveBeenCalledTimes(1);

  });

  it("If the turnstile is loading the submit button is disabled", () => {
    turnstileMock.loading = true;
    const {container} = render(<MemoryRouter><SignUp/></MemoryRouter>);
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

      if(!submit){
      throw new Error("missing submit button");
    }   

    expect(submit.disabled).toBe(true);

  });
    
});
import { describe, it, vi, expect, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useEffect, forwardRef, useImperativeHandle} from "react";
import SignIn from "./SignIn.tsx";

const turnstileMock = vi.hoisted(() => ({ loading: false }));

const authMocks = vi.hoisted(() => ({
  signInUser: vi.fn(),
}));

vi.mock("../lib/context/AuthContext.jsx", () => ({
  userAuth: () => ({
    session: { user: { id: "user-1" } },
    userData: {},
    getUserData: vi.fn(),
    signInUser: authMocks.signInUser,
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


describe("sign in testing", () => {
  //clean up
  afterEach(() => {
    cleanup();                      
    authMocks.signInUser.mockReset(); 
    turnstileMock.loading = false;
  });

  it("the turnstile widget renders", async () => {
    render(<MemoryRouter><SignIn/></MemoryRouter>);
    screen.getByTestId("turnstile")
  });

  it("If the email is the wrong format, the browser shows an error and signInUser is not called", () => {
    const {container} = render(<MemoryRouter><SignIn/></MemoryRouter>);
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!emailInput || !passwordInput || !submit){
      throw new Error("missing email, password or submit button");
    }

    fireEvent.change(emailInput, {target: {value: "not an email"}})
    fireEvent.click(submit);
    expect(emailInput.validity.typeMismatch).toBe(true);
    expect(authMocks.signInUser).not.toHaveBeenCalled();
  });

  it("If email is empty, thhe browser shows and error and signInUser isn't called", () => {
    const {container} = render(<MemoryRouter><SignIn/></MemoryRouter>);
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!emailInput || !passwordInput || !submit){
      throw new Error("missing email, password or submit button");
    }

    fireEvent.change(emailInput, {target: {value: ""}});
    fireEvent.click(submit);
    expect(emailInput.validity.valueMissing).toBe(true);
    expect(authMocks.signInUser).not.toHaveBeenCalled();
  });

  it("If the password is empty, the browser shows an error and signIn is not called", () => {
    const {container} = render(<MemoryRouter><SignIn/></MemoryRouter>);
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!emailInput || !passwordInput || !submit){
      throw new Error("missing email, password or submit button");
    }

    fireEvent.change(emailInput, {target: {value: "person@example.com"}})
    fireEvent.change(passwordInput , {target: {value: ""}});
    fireEvent.click(submit);
    expect(passwordInput.validity.valueMissing).toBe(true);
    expect(authMocks.signInUser).not.toHaveBeenCalled();
  })

  it("The form can be submitted through keyboard interaction", async () => {
    const {container} = render(<MemoryRouter><SignIn/></MemoryRouter>);
    const user = userEvent.setup();
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

      if(!emailInput || !passwordInput || !submit){
      throw new Error("missing email, password or submit button");
    }
    
    //simulate keyboard interaction

    //email
    await user.click(emailInput);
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
        expect(authMocks.signInUser).toHaveBeenCalledWith("person@example.com", "sdfsdfsdfd", "fake-token", "");
    });

  });


  //signInUser gets called on proper input
  it("Does the signInUser function call on button push with correct input", async () => {
    const {container} = render(<MemoryRouter><SignIn/></MemoryRouter>);
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const hp = container.querySelector<HTMLInputElement>("#website");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

      if(!emailInput || !passwordInput || !submit || !hp){
      throw new Error("missing email, password or submit button");
    }         
    
    fireEvent.change(hp, {target: {value: ""}});
    fireEvent.change(emailInput, {target: {value: "person@example.com"}});
    fireEvent.change(passwordInput, {target: {value: "sefsdfsdf"}});
    await waitFor(() => {
      expect(submit.disabled).toBe(false);
    });
    submit.click()
    await waitFor(() => {
      expect(authMocks.signInUser).toHaveBeenCalledWith("person@example.com", "sefsdfsdf", "fake-token", "")
    });
  });

  it("Does the visibility toggle work", async () => {
    const {container} = render(<MemoryRouter><SignIn/></MemoryRouter>);
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const toggle = container.querySelector<HTMLInputElement>("#visibility");

    if(!emailInput || !passwordInput || !toggle){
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
    authMocks.signInUser.mockResolvedValueOnce({success: false});

    const {container} = render(<MemoryRouter><SignIn/></MemoryRouter>);
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

      if(!emailInput || !passwordInput || !submit){
      throw new Error("missing email, password or submit button");
    }         

    fireEvent.change(emailInput, {target: {value: "person@example.com"}});
    fireEvent.change(passwordInput, {target: {value: "wrong-password"}});
    fireEvent.click(submit);

    await screen.findByText(/Email or password is incorrect, please try again./i);
    expect(emailInput.value).toBe("");
    expect(passwordInput.value).toBe("");
  });

  it("A successful signin takes user to Account page", async() => {
    authMocks.signInUser.mockResolvedValueOnce({success: true});

    const {container} = render(
    <MemoryRouter initialEntries={["/signin"]}>
      <Routes>
        <Route path="/signin" element={<SignIn/>}/>
        <Route path="/account" element={<p>Account Page</p>}/>
      </Routes>
    </MemoryRouter>);

    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');
    const hp = container.querySelector<HTMLInputElement>("#website");

    if(!emailInput || !passwordInput || !submit || !hp){
      throw new Error("missing email, password, submit or honeypot string");
    }   

    fireEvent.change(emailInput, {target: {value: "person@example.com"}});
    fireEvent.change(passwordInput, {target: {value: "sdfsdfsdf"}});
    fireEvent.change(hp, {target: {value: ""}});
    fireEvent.click(submit);

    await screen.findByText(/Account Page/i);
    
  });

  it("link to password-reset goes to the proper pages", async () => {
    const {container} = render(
    <MemoryRouter initialEntries={["/signin"]}>
      <Routes>
        <Route path="/signin" element={<SignIn/>}/>
        <Route path="/password-reset" element={<p>Password Reset</p>}/>
      </Routes>
    </MemoryRouter>);

    const forgot = container.querySelector("#forgot");

    if(!forgot){
      throw new Error("missing links");
    }

    fireEvent.click(forgot);
    await screen.findByText(/Password Reset/i);
    
  })

  it("link to Sign Up goes to the proper pages", async () => {
    const {container} = render(
    <MemoryRouter initialEntries={["/signin"]}>
      <Routes>
        <Route path="/signin" element={<SignIn/>}/>
        <Route path="/signup" element={<p>Sign Up Page</p>}/>
      </Routes>
    </MemoryRouter>);

    const signup = container.querySelector("#signup");

    if(!signup){
      throw new Error("missing links");
    }

    fireEvent.click(signup);
    await screen.findByText(/Sign Up Page/i);
    
  });

  it("submit button is disabled while signInUser is running", async () => {
    authMocks.signInUser.mockReturnValueOnce(new Promise(() => {}));

    const {container} = render(<MemoryRouter><SignIn/></MemoryRouter>);
    const emailInput = container.querySelector<HTMLInputElement>("#email");
    const passwordInput = container.querySelector<HTMLInputElement>("#password");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

      if(!emailInput || !passwordInput || !submit){
      throw new Error("missing email, password or submit button")
    }         

    fireEvent.change(emailInput, {target: {value: "person@example.com"}});
    fireEvent.change(passwordInput, {target: {value: "wrong-password"}});
    fireEvent.click(submit);

    expect(submit.disabled).toBe(true);
    expect(submit.textContent).toBe("Submitting...");

    fireEvent.click(submit);
    expect(authMocks.signInUser).toHaveBeenCalledTimes(1);

  });

  it("If the turnstile is loading the submit button is disabled", () => {
    turnstileMock.loading = true;
    const {container} = render(<MemoryRouter><SignIn/></MemoryRouter>);
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

      if(!submit){
      throw new Error("missing submit button");
    }   

    expect(submit.disabled).toBe(true);

  });

});
import { describe, it, vi, expect, afterEach, beforeEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "../lib/ProtectedRoute.tsx";
import { useEffect, forwardRef, useImperativeHandle} from "react";
import { userEvent } from "@testing-library/user-event";
import PasswordChange from "./PasswordChange.tsx";

const turnstileMock = vi.hoisted(() => ({ loading: false }));

const authMocks = vi.hoisted(() => ({
  session: {user: {id: "user-1"}} as any,
  signOut: vi.fn(),
  changePass: vi.fn(),
  clearAuthState: vi.fn(),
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


vi.mock("../lib/context/AuthContext.jsx", () => ({
  userAuth: () => ({
    session: authMocks.session,
    signOut: authMocks.signOut,
    changePass: authMocks.changePass,
    clearAuthState: authMocks.clearAuthState,
  }),
}));

beforeEach(() => {
  authMocks.session = {user: {id: "user-1"}};
});

afterEach(() => {
  cleanup();                      
  turnstileMock.loading = false;
});

describe("Reset Password tests", () => {
  it("the turnstile widget renders", async () => {
    render(<MemoryRouter><PasswordChange/></MemoryRouter>);
    screen.getByTestId("turnstile")
  });

  it("The form can be submitted through keyboard interaction", async () => {
    authMocks.changePass.mockResolvedValueOnce({ success: true });
      const {container} = render(<MemoryRouter><PasswordChange/></MemoryRouter>);
      const user = userEvent.setup();
      const oldPasswordInput = container.querySelector<HTMLInputElement>("input[name='oldpassword']");
      const passwordInput = container.querySelector<HTMLInputElement>("input[name='password']");
      const confirmInput = container.querySelector<HTMLInputElement>("input[name='confirmpassword']")
      const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');
  
        if(!passwordInput || !oldPasswordInput || !submit){
        throw new Error("missing old password, password or submit button");
      }
      
      //simulate keyboard interaction
  
      //old password
      await user.click(oldPasswordInput);
      await user.keyboard("dsdfsdfsdf");
      await user.tab();
      //new password
      await user.keyboard("sdfsdfsdfd");
      await user.tab()
      await user.keyboard("sdfsdfsdfd");
      //skip the password visiblity toggle
      await user.tab();
      await user.tab();

      expect(document.activeElement).toBe(submit);
  
      await user.keyboard("{enter}");
      await waitFor(() => {
          expect(authMocks.changePass).toHaveBeenCalledWith( "sdfsdfsdfd", "dsdfsdfsdf", "fake-token");
      });
  
    });

  it("Does the visibility toggle work", async () => {
    const {container} = render(<MemoryRouter><PasswordChange/></MemoryRouter>);
    const oldPasswordInput = container.querySelector<HTMLInputElement>("input[name='oldpassword']");
    const passwordInput = container.querySelector<HTMLInputElement>("input[name='password']");
    const confirmInput = container.querySelector<HTMLInputElement>("input[name='confirmpassword']")
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');
    const toggle = container.querySelector<HTMLInputElement>("#visibility");
      if(!passwordInput || !oldPasswordInput || !submit){
      throw new Error("missing old password, password or submit button");
    }
  
    if(!oldPasswordInput || !passwordInput || !confirmInput|| !toggle){
      throw new Error("missing old password, password, password confirmation, visibility or submit button");
    }    

    fireEvent.change(oldPasswordInput, {target: {value : "dsdsdfsdf"}})
    fireEvent.change(passwordInput, {target: {value: "sdfasdfsadf"}});
    fireEvent.change(confirmInput, {target: {value: "sdfasdfsadf"}});
    //type password -> type text
    fireEvent.click(toggle);
    expect(passwordInput.type).toBe("text");
    expect(oldPasswordInput.type).toBe("text");
    expect(confirmInput.type).toBe("text");
    //type text -> type password
    fireEvent.click(toggle);
    expect(oldPasswordInput.type).toBe("password");
    expect(passwordInput.type).toBe("password");
    expect(confirmInput.type).toBe("password");
  });

  it("If the password is empty, the browser shows an error and signIn is not called", () => {
    const {container} = render(<MemoryRouter><PasswordChange/></MemoryRouter>);
    const oldPasswordInput = container.querySelector<HTMLInputElement>("input[name='oldpassword']");
    const passwordInput = container.querySelector<HTMLInputElement>("input[name='password']");
    const confirmInput = container.querySelector<HTMLInputElement>("input[name='confirmpassword'")
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!oldPasswordInput || !passwordInput || !confirmInput ||!submit){
      throw new Error("missing email, password or submit button");
    }

    fireEvent.change(oldPasswordInput, {target: {value: "oldpassword"}});
    fireEvent.change(passwordInput , {target: {value: ""}});
     fireEvent.change(confirmInput, {target: {value: "confirmpass"}});
    fireEvent.click(submit);
    expect(passwordInput.validity.valueMissing).toBe(true);
    expect(authMocks.changePass).not.toHaveBeenCalled();
  });
  
  it("If the old password is empty, the browser shows an error and signIn is not called", () => {
    const {container} = render(<MemoryRouter><PasswordChange/></MemoryRouter>);
    const oldPasswordInput = container.querySelector<HTMLInputElement>("input[name='oldpassword']");
    const passwordInput = container.querySelector<HTMLInputElement>("input[name='password']");
    const confirmInput = container.querySelector<HTMLInputElement>("input[name='confirmpassword'")
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!oldPasswordInput || !passwordInput || !confirmInput ||!submit){
      throw new Error("missing email, password or submit button");
    }

    fireEvent.change(oldPasswordInput, {target: {value: ""}});
    fireEvent.change(passwordInput , {target: {value: "pass"}});
     fireEvent.change(confirmInput, {target: {value: "pass"}});
    fireEvent.click(submit);
    expect(oldPasswordInput.validity.valueMissing).toBe(true);
    expect(authMocks.changePass).not.toHaveBeenCalled();
  });

  it("If the confirm password is empty, the browser shows an error and signIn is not called", () => {
    const {container} = render(<MemoryRouter><PasswordChange/></MemoryRouter>);
    const oldPasswordInput = container.querySelector<HTMLInputElement>("input[name='oldpassword']");
    const passwordInput = container.querySelector<HTMLInputElement>("input[name='password']");
    const confirmInput = container.querySelector<HTMLInputElement>("input[name='confirmpassword'")
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!oldPasswordInput || !passwordInput || !confirmInput ||!submit){
      throw new Error("missing email, password or submit button");
    }

    fireEvent.change(oldPasswordInput, {target: {value: "oldpass"}});
    fireEvent.change(passwordInput , {target: {value: "pass"}});
     fireEvent.change(confirmInput, {target: {value: ""}});
    fireEvent.click(submit);
    expect(confirmInput.validity.valueMissing).toBe(true);
    expect(authMocks.changePass).not.toHaveBeenCalled();
  });

  it("If the new password and confirm password don't match", async() => {
    const {container} = render(<MemoryRouter><PasswordChange/></MemoryRouter>);
    const oldPasswordInput = container.querySelector<HTMLInputElement>("input[name='oldpassword']");
    const passwordInput = container.querySelector<HTMLInputElement>("input[name='password']");
    const confirmInput = container.querySelector<HTMLInputElement>("input[name='confirmpassword'")
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!oldPasswordInput || !passwordInput || !confirmInput ||!submit){
      throw new Error("missing email, password or submit button");
    }

    fireEvent.change(oldPasswordInput, {target: {value: "oldpass"}});
    fireEvent.change(passwordInput , {target: {value: "password1"}});
     fireEvent.change(confirmInput, {target: {value: "password2"}});
    fireEvent.click(submit);
    
    await screen.findByText(/The passwords do not match./i);
    expect(authMocks.changePass).not.toHaveBeenCalled();
  });

  it("If new and old password are the same it can't submit", async() => {
    const {container} = render(<MemoryRouter><PasswordChange/></MemoryRouter>);
    const oldPasswordInput = container.querySelector<HTMLInputElement>("input[name='oldpassword']");
    const passwordInput = container.querySelector<HTMLInputElement>("input[name='password']");
    const confirmInput = container.querySelector<HTMLInputElement>("input[name='confirmpassword'")
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!oldPasswordInput || !passwordInput || !confirmInput ||!submit){
      throw new Error("missing email, password or submit button");
    }

    fireEvent.change(oldPasswordInput, {target: {value: "password1"}});
    fireEvent.change(passwordInput , {target: {value: "password1"}});
     fireEvent.change(confirmInput, {target: {value: "password1"}});
    fireEvent.click(submit);
    
    await screen.findByText(/New Password cannot match old password/i);
    expect(authMocks.changePass).not.toHaveBeenCalled();
  });

  it("If the turnstile is loading the submit button is disabled", () => {
    turnstileMock.loading = true;
    const {container} = render(<MemoryRouter><PasswordChange/></MemoryRouter>);
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

      if(!submit){
      throw new Error("missing submit button");
    }   

    expect(submit.disabled).toBe(true);

  });

  it("A successful password happens, and the authState is cleared", async() => {
    vi.useFakeTimers({ shouldAdvanceTime: true }); 
    authMocks.changePass.mockResolvedValueOnce({success: true});

    const {container} = render(
    <MemoryRouter initialEntries={["/password-change"]}>
      <Routes>
        <Route path="/password-change" element={<PasswordChange/>}/>
        <Route path="/signin" element={<p>Sign In</p>}/>
      </Routes>
    </MemoryRouter>);

    const oldPasswordInput = container.querySelector<HTMLInputElement>("input[name='oldpassword']");
    const passwordInput = container.querySelector<HTMLInputElement>("input[name='password']");
     const confirmInput = container.querySelector<HTMLInputElement>("input[name='confirmpassword']");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!oldPasswordInput || !passwordInput || !confirmInput ||!submit){
      throw new Error("missing something");
    }

    fireEvent.change(oldPasswordInput, {target: {value: "oldpassword123"}});
    fireEvent.change(passwordInput, {target: {value: "password123"}});
    fireEvent.change(confirmInput, {target: {value: "password123"}});
    fireEvent.click(submit);

    expect(authMocks.changePass).toHaveBeenCalledWith("password123", "oldpassword123", "fake-token");
    expect(submit.disabled).toBe(true);
    
    await screen.findByText(/Password has been changed/i);
    //have to set a fake timer since I use a real setTimeout in the code
    vi.advanceTimersByTime(3000);
    await waitFor(
      () => expect(authMocks.clearAuthState).toHaveBeenCalled(),
      { timeout: 4000 }
    );
    vi.useRealTimers();
    
  });

  it("The protected route prevents using without an active session", async() => {
    authMocks.session = null;
    const {container} = render(
    <MemoryRouter initialEntries={["/password-change"]}>
      <Routes>
        <Route path="/password-change" element={<ProtectedRoute><PasswordChange/></ProtectedRoute>}/>
        <Route path="/signin" element={<p>Sign In</p>}/>
      </Routes>
    </MemoryRouter>);

    await screen.findByText(/Sign In/i);
    expect(screen.queryByRole("heading", {name: "Change Password"})).toBeNull()
  });

  it("The protected route doesn't prevent user with current session", async() => {
    const {container} = render(
    <MemoryRouter initialEntries={["/password-change"]}>
      <Routes>
        <Route path="/password-change" element={<ProtectedRoute><PasswordChange/></ProtectedRoute>}/>
        <Route path="/signin" element={<p>Sign In</p>}/>
      </Routes>
    </MemoryRouter>);

    await screen.findByText(/Change Password/i);
  });

  it("A failed password change happens, and an error is shown and inputs are cleared", async() => {
    vi.useFakeTimers({ shouldAdvanceTime: true }); 
    authMocks.changePass.mockResolvedValueOnce({success: false});

    const {container} = render(
    <MemoryRouter initialEntries={["/password-change"]}>
      <Routes>
        <Route path="/password-change" element={<PasswordChange/>}/>
        <Route path="/signin" element={<p>Sign In</p>}/>
      </Routes>
    </MemoryRouter>);

    const oldPasswordInput = container.querySelector<HTMLInputElement>("input[name='oldpassword']");
    const passwordInput = container.querySelector<HTMLInputElement>("input[name='password']");
    const confirmInput = container.querySelector<HTMLInputElement>("input[name='confirmpassword']");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!oldPasswordInput || !passwordInput || !confirmInput ||!submit){
      throw new Error("missing something");
    }

    fireEvent.change(oldPasswordInput, {target: {value: "oldpassword123"}});
    fireEvent.change(passwordInput, {target: {value: "password123"}});
    fireEvent.change(confirmInput, {target: {value: "password123"}});
    fireEvent.click(submit);

    await screen.findByText(/There was an error updating password. Please try again/i);
    expect(authMocks.changePass).toHaveBeenCalledWith("password123", "oldpassword123", "fake-token");
    expect(submit.disabled).toBe(true);
    expect(oldPasswordInput.value).toBe("");
    expect(passwordInput.value).toBe("");
    expect(confirmInput.value).toBe("");
    expect(authMocks.clearAuthState).not.toHaveBeenCalled();
    
  });

  it("If turnstile never sends a token, the form cannot submit", async () => {
    turnstileMock.loading = true;
    const {container} = render(<MemoryRouter><PasswordChange/></MemoryRouter>);
    const oldPasswordInput = container.querySelector<HTMLInputElement>("input[name='oldpassword']");
    const passwordInput = container.querySelector<HTMLInputElement>("input[name='password']");
    const confirmInput = container.querySelector<HTMLInputElement>("input[name='confirmpassword']");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');
    const form = container.querySelector("form");

    if(!oldPasswordInput || !passwordInput || !confirmInput ||!submit || !form){
      throw new Error("missing something");
    }

    fireEvent.change(oldPasswordInput, {target: {value: "oldpassword123"}});
    fireEvent.change(passwordInput, {target: {value: "password123"}});
    fireEvent.change(confirmInput, {target: {value: "password123"}});
    fireEvent.submit(form);

    await screen.findByText(/Turnstile Token needed to submit/i);
    expect(authMocks.changePass).not.toHaveBeenCalled()
  });


});
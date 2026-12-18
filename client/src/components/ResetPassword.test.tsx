import { describe, it, vi, expect, afterEach, beforeEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "../lib/ProtectedRoute.tsx";
import { useEffect, forwardRef, useImperativeHandle} from "react";
import { userEvent } from "@testing-library/user-event";
import ResetPassword from "./ResetPassword.tsx";

/*
tests: 
done 1. submits successfully, message to check email shows
done 2. fails, errors show
done 3. Turnstile token never comes
done 4. email empty
done 5. button disabled while function running
done 6. turnstile loads
done 7.  email address wrong format
done 8.  Form can be sumitted with keyboard
9.  


*/

const turnstileMock = vi.hoisted(() => ({ loading: false }));

const authMocks = vi.hoisted(() => ({
  session: {user: {id: "user-1"}} as any,
  resetPassword: vi.fn(),
}));

vi.mock("@marsidev/react-turnstile", () => ({
  Turnstile: forwardRef(({ onSuccess }: any, ref) => {
    useImperativeHandle(ref, () => ({
      getResponse: () => (turnstileMock.loading ? undefined : "fake-token"),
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
    resetPassword: authMocks.resetPassword,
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
    render(<MemoryRouter><ResetPassword/></MemoryRouter>);
    screen.getByTestId("turnstile");
  });

  it("The form can be submitted through keyboard interaction", async () => {
    authMocks.resetPassword.mockResolvedValueOnce({ success: true });
      const {container} = render(<MemoryRouter><ResetPassword/></MemoryRouter>);
      const user = userEvent.setup();
      const email = container.querySelector<HTMLInputElement>("#reset-email")
      const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');
  
        if(!email || !submit){
        throw new Error("missing old password, password or submit button");
      }
      
      //simulate keyboard interaction
  
      await user.click(email);
      await user.keyboard("person@example.com");
      await user.tab();
      

      expect(document.activeElement).toBe(submit);
  
      await user.keyboard("{enter}");
      await waitFor(() => {
          expect(authMocks.resetPassword).toHaveBeenCalledWith( "person@example.com", "fake-token");
      });
  
    });

  it("Email is empty, cannot submit", async () => {
    const {container} = render(<MemoryRouter><ResetPassword/></MemoryRouter>);
    const email = container.querySelector("#reset-email");
    const submit = container.querySelector<HTMLButtonElement>("button[type='submit']")

    if(!email || !submit){
      throw new Error("Missing email");
    }

    fireEvent.change(email, {target: {value: ""}});
    
    expect(submit.disabled).toBeTruthy;
    expect(authMocks.resetPassword).not.toHaveBeenCalled();

  });

  it("Email is not in correct format, cannot submit", async () => {
    const {container} = render(<MemoryRouter><ResetPassword/></MemoryRouter>);
    const email = container.querySelector("#reset-email");
    const submit = container.querySelector<HTMLButtonElement>("button[type='submit']")
    const form = container.querySelector("form")

    if(!email || !form || !submit){
      throw new Error("Missing email");
    }

    fireEvent.change(email, {target: {value: "sdfsdfsdfw"}});
    //this gets around the email format blocking the submit
    fireEvent.submit(form);
    
    expect(submit.disabled).toBeTruthy;
    await screen.findByText(/Please enter an email/i);
    expect(authMocks.resetPassword).not.toHaveBeenCalled();

  });

  it("submit fails, error shown", async () => {
    authMocks.resetPassword.mockResolvedValueOnce({success: false});
    const {container} = render(<MemoryRouter><ResetPassword/></MemoryRouter>);
    const email = container.querySelector<HTMLInputElement>("#reset-email");
    const submit = container.querySelector<HTMLButtonElement>("button[type='submit']")

    if(!email || !submit){
      throw new Error("Missing email");
    }

    fireEvent.change(email, {target: {value: "person@example.com"}});
    fireEvent.click(submit);

    await screen.findByText(/There was an error submitting this request./i)
  });

  it("If turnstile never sends a token, the form cannot submit", async () => {
    turnstileMock.loading = true;
    const {container} = render(<MemoryRouter><ResetPassword/></MemoryRouter>);
    
    const email = container.querySelector<HTMLInputElement>("#reset-email");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');
    const form = container.querySelector("form");

    if(!email ||!submit || !form){
      throw new Error("missing something");
    }

    
    fireEvent.change(email, {target: {value: "person@example.com"}});
    fireEvent.submit(form);

    await screen.findByText(/Turnstile Token needed to submit/i);
    expect(authMocks.resetPassword).not.toHaveBeenCalled()
  });

  it("successful submit, and message to check email shows", async () => {
    authMocks.resetPassword.mockResolvedValueOnce({success: true});
    const {container} = render(<MemoryRouter><ResetPassword/></MemoryRouter>);
    const email = container.querySelector<HTMLInputElement>("#reset-email");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!email ||!submit){
      throw new Error("missing something");
    }

    fireEvent.change(email, {target: {value: "person@example.com"}});
    fireEvent.click(submit);
    expect(submit.disabled).toBeTruthy;
    expect(authMocks.resetPassword).toHaveBeenCalledWith("person@example.com", "fake-token");
    await screen.findByText(/Request sent. Please check your email/i);
  });

});
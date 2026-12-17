import { describe, it, vi, expect, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useEffect, forwardRef, useImperativeHandle} from "react";
import { userEvent } from "@testing-library/user-event";
import ResetPassword from "./ResetPassword.tsx";
/*
Mock: auth
Mock: Turnstile

Tests: 
done 1.  Does turnstile render
2.  if turnstile token not issued, funciton blocked
3.  Successful request, load check email page
done 4.  Failure requesting password change, error shown
done 5.  button disabled when turnstile loading
done 6.  If email format is wrong, error shown, function will not run
done 7.  If email is empty, function doesn't run
done 8. Can form be submitted with Keyboard
*/

const turnstileMock = vi.hoisted(() => ({ loading: false }));

const authMocks = vi.hoisted(() => ({
  resetPassword: vi.fn(),
}));

vi.mock("../lib/context/AuthContext.jsx", () => ({
  userAuth: () => ({
    session: { user: { id: "user-1" } },
    userData: {},
    getUserData: vi.fn(),
    resetPassword: authMocks.resetPassword,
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

afterEach(() => {
  cleanup();                      
  authMocks.resetPassword.mockReset(); 
  turnstileMock.loading = false;
});

describe("Reset Password tests", () => {
  it("the turnstile widget renders", async () => {
    render(<MemoryRouter><ResetPassword/></MemoryRouter>);
    screen.getByTestId("turnstile")
    });

  it("If the email is the wrong format, the browser shows an error and signInUser is not called", () => {
    const {container} = render(<MemoryRouter><ResetPassword/></MemoryRouter>);
    const emailInput = container.querySelector<HTMLInputElement>("#reset-email");

    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!emailInput || !submit){
      throw new Error("missing email, password or submit button");
    }

    fireEvent.change(emailInput, {target: {value: "not an email"}})
    fireEvent.click(submit);
    expect(emailInput.validity.typeMismatch).toBe(true);
    expect(authMocks.resetPassword).not.toHaveBeenCalled();
  });

  it("If email is empty, thhe browser shows and error and signInUser isn't called", () => {
    const {container} = render(<MemoryRouter><ResetPassword/></MemoryRouter>);
    const emailInput = container.querySelector<HTMLInputElement>("#reset-email");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!emailInput || !submit){
      throw new Error("missing email, password or submit button");
    }

    fireEvent.change(emailInput, {target: {value: ""}});
    fireEvent.click(submit);
    expect(emailInput.validity.valueMissing).toBe(true);
    expect(authMocks.resetPassword).not.toHaveBeenCalled();
  });

it("If the turnstile is loading the submit button is disabled", () => {
    turnstileMock.loading = true;
    const {container} = render(<MemoryRouter><ResetPassword /></MemoryRouter>);
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

      if(!submit){
      throw new Error("missing submit button");
    }   

    expect(submit.disabled).toBe(true);

  });

  it("The form can be submitted through keyboard interaction", async () => {
    authMocks.resetPassword.mockResolvedValueOnce({ success: true });
    const {container} = render(<MemoryRouter><ResetPassword/></MemoryRouter>);
    const user = userEvent.setup();
    const emailInput = container.querySelector<HTMLInputElement>("#reset-email");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

      if(!emailInput || !submit){
      throw new Error("missing email, password or submit button");
    }
    
    //simulate keyboard interaction

    //email
    await user.click(emailInput);
    await user.keyboard("person@example.com");
    await user.tab();
  
    expect(document.activeElement).toBe(submit);

    await user.keyboard("{enter}");
    await waitFor(() => {
        expect(authMocks.resetPassword).toHaveBeenCalledWith("person@example.com", "fake-token");
    });
  
  });

  it("failed reset Password attempt shows error and clears fields", async () => {
    authMocks.resetPassword.mockResolvedValueOnce({success: false});

    const {container} = render(<MemoryRouter><ResetPassword/></MemoryRouter>);
    const emailInput = container.querySelector<HTMLInputElement>("#reset-email");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

      if(!emailInput || !submit){
      throw new Error("missing email, password or submit button");
    }         

    fireEvent.change(emailInput, {target: {value: "wrong@example.com"}});
    fireEvent.click(submit);

    await screen.findByText(/There was an error submitting this request/i);
    const emailInputUpdate = container.querySelector<HTMLInputElement>("#reset-email");

    expect(emailInputUpdate?.value).toBe("")
    screen.findByText(/There was an error submitting this request./i)
  });

  it("A successful reset password takes user to check email page", async() => {
    authMocks.resetPassword.mockResolvedValueOnce({success: true});

    const {container} = render(<MemoryRouter><ResetPassword/></MemoryRouter>);
    const emailInput = container.querySelector<HTMLInputElement>("#reset-email");
    const submit = container.querySelector<HTMLButtonElement>('button[type="submit"]');

    if(!emailInput || !submit){
      throw new Error("missing email or submit or string");
    }   

    fireEvent.change(emailInput, {target: {value: "person@example.com"}});
    fireEvent.click(submit);

    await screen.findByText(/Please check your email./i);
      
    });

});
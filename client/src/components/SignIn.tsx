import React from 'react';
import { useState, useRef } from 'react';
import { userAuth } from '../lib/context/AuthContext.jsx';
import { useNavigate, Link } from 'react-router-dom';
import { Turnstile } from '@marsidev/react-turnstile';
import type { TurnstileInstance } from '@marsidev/react-turnstile';
import type { ChangeEvent } from 'react';
import type { SyntheticEvent } from 'react';

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [hp, setHp] = useState("");
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const turnstileRef = useRef<TurnstileInstance>(null);
  const sitekey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
  const { signInUser } = userAuth();
  const navigate = useNavigate();
  let buttonText;

  //handle text on the submit button during turnstile loading, normal use and submitting
  if(!turnstileToken){
    buttonText = "Loading ...";
  } else if(submitting){
    buttonText = "Submitting...";
  } else{
    buttonText = "Log In";
  }

  const handleSignIn = async (e : SyntheticEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setSubmitting(true);

    const token = turnstileRef.current?.getResponse();

    if (!token) {
    setError("Please complete the verification first");
    setSubmitting(false);
    return;

  }
    const res = await signInUser(email, password, token, hp);
    
      if(res?.success === true) {
        turnstileRef.current?.reset();
        setEmail("");
        setPassword("");
        setHp("");
        navigate("/account");
        setTurnstileToken("");
        return;
      } else {
        turnstileRef.current?.reset();
        
        setError("Email or password is incorrect, please try again.");
        setEmail("");
        setPassword("");
        setHp("");
        setTurnstileToken("");
      }
      setSubmitting(false);
  }

  const handleCheck = (e : ChangeEvent<HTMLInputElement>) => {
    visible ? setVisible(false) : setVisible(true);
  };

  return (
    <div className="form">
      <h1>Sign In</h1>
      <h2>Don't have an account?<br></br>
      <Link to="/signup" id="signup">Sign up</Link></h2>
      <p>{error ? error : ""}</p>
      <form onSubmit={handleSignIn}>
        <div className="inputs">
          <div hidden aria-hidden="true">
            <label htmlFor="website">Leave this field empty</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={hp}
              onChange={(e) => setHp(e.target.value)}
              />
          </div>
          <label htmlFor="email">Email Address</label>
          <input 
          type="email" 
          id="email" 
          value={email} 
          name="email"
          onChange={(e) => setEmail(e.target.value)} 
          placeholder="email" 
          required 
          autoComplete="email"/>
          <label htmlFor="password">Password</label>
          <input 
          type={visible ? "text" : "password"} 
          id="password" 
          value={password} 
          name="password"
          onChange={(e) => setPassword(e.target.value)} 
          placeholder="password" 
          required 
          autoComplete="password"/>
          </div>
          <div className="vis-div">
          <input 
          type="checkbox" 
          id="visibility" 
          name="visibility" 
          className="visibility" 
          checked={visible} 
          onChange={handleCheck}/>
          </div>
          <label htmlFor="visibility">
          show password
          </label>
          <Turnstile
            ref={turnstileRef}
            siteKey={sitekey}
            className="turnstile"
            onSuccess={setTurnstileToken}
            onExpire={() => setTurnstileToken("")}
            onError={() => setTurnstileToken("")}
          />
          <button id="submit-button" type="submit" disabled={!turnstileToken || submitting} >{buttonText}</button>
        </form>
      <p className="forgot">
        <Link to="/password-reset" id="forgot">Forgot Password?</Link>
      </p>
    </div>
  )
};
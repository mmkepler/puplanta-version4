import React from 'react';
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { userAuth } from '../lib/context/AuthContext.jsx';
import "../styles/validate.css";
import supabase from '../lib/supabase.js';

export default function Validate() {
  const {loading, session} = userAuth();
  const navigate = useNavigate();

  useEffect(() => {
   supabase.auth.onAuthStateChange(async (event, session) => {
     navigate("/password-change");
   })
  }, []);
  
  return (
    <div id="validate">
      <h1>Please wait while we validate your link</h1>
      <div id="validate-wrapper">
      {loading && 
        <div id="animation">
          <div className="spinner"></div>
        </div>}
        <Link to="/password-change" id="in-case" >Click here if page does not load</Link>
      </div>
    </div>
  )
};


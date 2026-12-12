import { useNavigate, NavLink } from "react-router-dom";
import { userAuth } from "../lib/context/AuthContext.jsx";
import "../styles/nav.css";
import type { MouseEvent } from "react";

export default function Nav() {
  const {session, signOut} = userAuth();
  const navigate = useNavigate();
  const handleSignOut = (e: MouseEvent) => {
    e.preventDefault();
    signOut();
    navigate("/");
  }
  return (
    <nav id="nav">
      <ul id="nav-ul">
      <li className="nav-links puplanta"><NavLink to="/" className={({ isActive }) => (isActive ? "active-link" : "inactive-link")}>Puplanta</NavLink></li>
        <li className="nav-links"><NavLink to="/about" className={({ isActive }) => (isActive ? "active-link" : "inactive-link")}>About</NavLink></li>
        <li className="nav-links"><NavLink to="/parks" className={({ isActive }) => (isActive ? "active-link" : "inactive-link")}>Parks</NavLink></li>
        <li className="nav-links"><NavLink to="/stores" className={({ isActive }) => (isActive ? "active-link" : "inactive-link")}>Stores</NavLink></li>
        { !session && <li className="nav-links"><NavLink to="/signin" className={({ isActive }) => (isActive ? "active-link" : "inactive-link")}>Sign In</NavLink></li>}
        { session && <li className="nav-links"><NavLink to="/account" className={({ isActive }) => (isActive ? "active-link" : "inactive-link")}>Account</NavLink></li>}
        {  session &&<li className="nav-links signout" ><button onClick={e => handleSignOut(e)} id="signout">Sign Out</button></li>}
      </ul>
    </nav>
  )
};

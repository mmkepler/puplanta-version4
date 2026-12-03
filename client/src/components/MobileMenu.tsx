import { userAuth } from "../lib/context/AuthContext.jsx"
import { useNavigate, NavLink } from "react-router-dom"
import type { MouseEvent } from "react";

type MobileMenuProps = {
  onCloseMenu: () => void;
};

export default function MobileMenu({onCloseMenu} : MobileMenuProps) {
  const { session, signOut} = userAuth();
  const navigate = useNavigate();

  const handleSignOut = (e: MouseEvent) => {
    e.preventDefault();
    signOut();
    navigate("/");
    onCloseMenu();
  };

  return (
    <nav id="mobile-menu">
      
      <ul id="mobile-menu-ul">
      <li className="mobile-nav-links puplanta" onClick={onCloseMenu}><NavLink to="/" className={({ isActive }) => (isActive ? "active-link" : "inactive-link")}>Puplanta</NavLink></li>
        <li className="mobile-nav-links" onClick={onCloseMenu}><NavLink to="/about" className={({ isActive }) => (isActive ? "active-link" : "inactive-link")}>About</NavLink></li>
        <li className="mobile-nav-links" onClick={onCloseMenu}><NavLink to="/parks" className={({ isActive }) => (isActive ? "active-link" : "inactive-link")}>Parks</NavLink></li>
        <li className="mobile-nav-links" onClick={onCloseMenu}><NavLink to="/stores" className={({ isActive }) => (isActive ? "active-link" : "inactive-link")}>Stores</NavLink></li>
        { !session && <li className="mobile-nav-links" onClick={onCloseMenu}><NavLink to="/signin" className={({ isActive }) => (isActive ? "active-link" : "inactive-link")}>Sign In</NavLink></li>}
        { session && <li className="mobile-nav-links" onClick={onCloseMenu}><NavLink to="/account" className={({ isActive }) => (isActive ? "active-link" : "inactive-link")}>Account</NavLink></li>}
        {  session &&<li className="mobile-nav-links signout" onClick={e => handleSignOut(e)}>Sign Out</li>}
      </ul>
      <span onClick={onCloseMenu} id="mobile-close">X</span>
    </nav>
  )
};

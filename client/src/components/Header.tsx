import Nav from "./Nav.js";
import MobileNav from "./MobileNav.js";
import "../styles/header.css";

export default function Header() {
  return (
    <div id="header">
      <Nav/>
      <MobileNav/>
    </div>
  )
};

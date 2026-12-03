import Nav from "./Nav.jsx";
import MobileNav from "./MobileNav.jsx";
import "../styles/header.css";

export default function Header() {
  return (
    <div id="header">
      <Nav/>
      <MobileNav/>
    </div>
  )
};

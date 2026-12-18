import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Navbar() {
  const { isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <img src="/logo.jpeg" alt="ShortLink logo" className="brand-logo" />
        ShortLink
      </Link>
      <nav className="nav-links">
        <NavLink to="/" end>Shorten</NavLink>
        <NavLink to="/contact">Contact</NavLink>
        <NavLink to="/about">About</NavLink>
        {isLoggedIn ? (
          <>
            <NavLink to="/links">My links</NavLink>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onLogout}>Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register" className="btn btn-primary btn-sm">Sign up</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
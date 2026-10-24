import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar" aria-label="Main navigation">
      {/* The brand link returns to the homepage from any route. */}
      <Link className="brand" to="/">
        DEV@Deakin
      </Link>

      <input
        className="nav-search"
        type="search"
        placeholder="Search..."
        aria-label="Search"
      />

      {/* These links open the post form and account login page. */}
      <div className="nav-actions">
        <Link className="post-button" to="/post">
          Post
        </Link>
        <Link className="nav-login-link" to="/login">
          Login
        </Link>
      </div>
    </nav>
  );
}
export default Navbar;
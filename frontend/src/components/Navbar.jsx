import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    // Send the user home after clearing their session.
    navigate("/");
  }
  return (
    <nav className="navbar" aria-label="Main navigation">
      <Link className="brand" to="/">
        DEV@Deakin
      </Link>
      <input
        className="nav-search"
        type="search"
        placeholder="Search..."
        aria-label="Search"
      />

      <div className="nav-actions">
        <Link className="nav-link" to="/browse">
          Browse Posts
        </Link>
        <Link className="nav-link" to="/pricing">
          Pricing
        </Link>
        <Link className="post-button" to="/post">
          Post
        </Link>
        {user ? (
          <>
            <span className="nav-user">{user.name.split(" ")[0]}</span>
            <span className={`plan-badge ${user.plan}`}>
              {user.plan === "paid" ? "Paid" : "Free"}
            </span>
            <button className="nav-logout" type="button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <Link className="nav-login-link" to="/login">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
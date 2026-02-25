import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function PublicLayout() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="public-shell">
      <header className="public-header">
        <Link to="/" className="brand-link">
          Ease<span>Hire</span>
        </Link>
        <nav className="public-nav">
          <NavLink to="/" className="public-nav-link">
            Home
          </NavLink>
          {isAuthenticated ? (
            <>
              <NavLink to="/dashboard" className="public-nav-link">
                Dashboard
              </NavLink>
              <button type="button" className="btn btn-outline" onClick={handleLogout}>
                Logout ({user?.role})
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="public-nav-link">
                Login
              </NavLink>
              <NavLink to="/signup" className="btn btn-primary">
                Create Account
              </NavLink>
            </>
          )}
        </nav>
      </header>
      <main className="public-main">
        <Outlet />
      </main>
    </div>
  );
}

export default PublicLayout;

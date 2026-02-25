import { useMemo, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ROLES } from "../utils/constants";

const COMMON_LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/profile", label: "Profile" },
  { to: "/profile/edit", label: "Edit Profile" },
];

const ROLE_LINKS = {
  [ROLES.USER]: [
    { to: "/user/search-professionals", label: "Search Professionals" },
    { to: "/user/my-requests", label: "My Requests" },
    { to: "/user/support-ticket", label: "Raise Ticket" },
  ],
  [ROLES.PROFESSIONAL]: [
    { to: "/professional/requests", label: "Requests Management" },
    { to: "/professional/jobs", label: "My Jobs" },
    { to: "/professional/earnings", label: "Earnings & Stats" },
    { to: "/professional/profile/edit", label: "Edit Pro Profile" },
    { to: "/professional/services", label: "Manage Services" },
  ],
  [ROLES.ADMIN]: [
    { to: "/admin", label: "Admin Panel" },
    { to: "/admin/users", label: "Users" },
    { to: "/admin/professionals", label: "Professionals" },
    { to: "/admin/requests", label: "Requests" },
    { to: "/admin/tickets", label: "Tickets" },
  ],
  [ROLES.SUPPORT]: [
    { to: "/support", label: "Support Panel" },
    { to: "/support/tickets", label: "Tickets Queue" },
  ],
};

function DashboardLayout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const links = useMemo(() => [...COMMON_LINKS, ...(ROLE_LINKS[user?.role] || [])], [user?.role]);

  const handleLogout = () => {
    logout();
    showToast("Logged out successfully.", "info");
    navigate("/");
  };

  return (
    <div className="dashboard-shell">
      <aside className={`sidebar ${isSidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          Ease<span>Hire</span>
        </div>
        <p className="sidebar-role">{user?.role}</p>
        <nav className="sidebar-nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `sidebar-link ${isActive ? "sidebar-link-active" : ""}`}
              onClick={() => setSidebarOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-header">
          <button type="button" className="btn btn-outline mobile-only" onClick={() => setSidebarOpen((prev) => !prev)}>
            Menu
          </button>
          <div className="header-profile">
            <span>{user?.name}</span>
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>
        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;

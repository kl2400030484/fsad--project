import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import StatCard from "../components/StatCard";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ROLES, REQUEST_STATUS, TICKET_STATUS } from "../utils/constants";
import { getMyRequests, getRequestsForProfessional, getAllRequests } from "../api/requestService";
import { getProfessionalStats } from "../api/professionalService";
import { getUsersForAdmin } from "../api/userService";
import { getTickets } from "../api/ticketService";

function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [cards, setCards] = useState([]);
  const [quickLinks, setQuickLinks] = useState([]);

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);
      try {
        if (user.role === ROLES.USER) {
          const [requests, tickets] = await Promise.all([
            getMyRequests(user.id),
            getTickets({ role: user.role, userId: user.id }),
          ]);
          setCards([
            { label: "Total Requests", value: requests.length, hint: "All client requests" },
            {
              label: "Pending Requests",
              value: requests.filter((entry) => entry.status === REQUEST_STATUS.PENDING).length,
              hint: "Awaiting professional response",
            },
            {
              label: "Completed Projects",
              value: requests.filter((entry) => entry.status === REQUEST_STATUS.COMPLETED).length,
              hint: "Projects delivered",
            },
            {
              label: "Open Tickets",
              value: tickets.filter((entry) => entry.status !== TICKET_STATUS.RESOLVED).length,
              hint: "Support follow-ups",
            },
          ]);
          setQuickLinks([
            { to: "/user/search-professionals", label: "Find Professionals" },
            { to: "/user/my-requests", label: "Track Requests" },
          ]);
          return;
        }

        if (user.role === ROLES.PROFESSIONAL) {
          const [stats, requests] = await Promise.all([getProfessionalStats(user.id), getRequestsForProfessional(user.id)]);
          setCards([
            { label: "Incoming Requests", value: requests.length, hint: "All request activity" },
            { label: "Pending Approval", value: stats.pending, hint: "Need your action" },
            { label: "Completed Jobs", value: stats.completed, hint: "Delivered projects" },
            { label: "Total Earnings", value: `$${stats.earnings}`, hint: "From completed projects" },
          ]);
          setQuickLinks([
            { to: "/professional/requests", label: "Manage Requests" },
            { to: "/professional/services", label: "Edit Services" },
          ]);
          return;
        }

        if (user.role === ROLES.ADMIN) {
          const [users, requests, tickets] = await Promise.all([
            getUsersForAdmin(),
            getAllRequests(),
            getTickets({ role: user.role, userId: user.id }),
          ]);
          const professionals = users.filter((entry) => entry.role === ROLES.PROFESSIONAL);
          setCards([
            { label: "Total Users", value: users.length, hint: "All registered accounts" },
            { label: "Professionals", value: professionals.length, hint: "Verified + pending" },
            { label: "Platform Requests", value: requests.length, hint: "Hiring requests in system" },
            { label: "Support Tickets", value: tickets.length, hint: "All support conversations" },
          ]);
          setQuickLinks([
            { to: "/admin/professionals", label: "Review Professionals" },
            { to: "/admin/tickets", label: "Ticket Oversight" },
          ]);
          return;
        }

        const tickets = await getTickets({ role: user.role, userId: user.id });
        setCards([
          {
            label: "Open Tickets",
            value: tickets.filter((entry) => entry.status === TICKET_STATUS.OPEN).length,
            hint: "New support requests",
          },
          {
            label: "In Progress",
            value: tickets.filter((entry) => entry.status === TICKET_STATUS.IN_PROGRESS).length,
            hint: "Currently handled",
          },
          {
            label: "Resolved",
            value: tickets.filter((entry) => entry.status === TICKET_STATUS.RESOLVED).length,
            hint: "Completed conversations",
          },
          { label: "Total Queue", value: tickets.length, hint: "All assigned items" },
        ]);
        setQuickLinks([
          { to: "/support/tickets", label: "Open Ticket Queue" },
          { to: "/support", label: "Support Dashboard" },
        ]);
      } catch (error) {
        showToast(error.message || "Unable to load dashboard.", "error");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [showToast, user]);

  const welcomeMessage = useMemo(
    () => `Welcome ${user.name}. This is your ${user.role.toLowerCase()} command center.`,
    [user.name, user.role]
  );

  if (loading) {
    return <Loader text="Loading dashboard metrics..." />;
  }

  return (
    <section>
      <div className="card page-intro">
        <h1>Dashboard</h1>
        <p>{welcomeMessage}</p>
      </div>

      <div className="stats-grid">
        {cards.map((card) => (
          <StatCard key={card.label} label={card.label} value={card.value} hint={card.hint} />
        ))}
      </div>

      <div className="card">
        <h3>Quick Actions</h3>
        <div className="button-row">
          {quickLinks.map((item) => (
            <Link key={item.to} to={item.to} className="btn btn-outline">
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default DashboardPage;

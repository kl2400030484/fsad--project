import { useEffect, useState } from "react";
import Loader from "../components/Loader";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getUsersForAdmin } from "../api/userService";
import { getProfessionals } from "../api/professionalService";
import { getAllRequests } from "../api/requestService";
import { getTickets } from "../api/ticketService";
import { PROFESSIONAL_STATUS } from "../utils/constants";

function AdminPanelPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    async function loadAdminStats() {
      setLoading(true);
      try {
        const [users, professionals, requests, tickets] = await Promise.all([
          getUsersForAdmin(),
          getProfessionals({ includeAll: true }),
          getAllRequests(),
          getTickets({ role: user.role, userId: user.id }),
        ]);
        setStats({
          users: users.length,
          professionals: professionals.length,
          pendingProfessionals: professionals.filter((entry) => entry.status === PROFESSIONAL_STATUS.PENDING).length,
          requests: requests.length,
          tickets: tickets.length,
        });
      } catch (error) {
        showToast(error.message || "Unable to load admin panel data.", "error");
      } finally {
        setLoading(false);
      }
    }
    loadAdminStats();
  }, [showToast, user.id, user.role]);

  if (loading) {
    return <Loader text="Loading admin panel..." />;
  }

  if (!stats) {
    return (
      <section className="card">
        <p>Admin panel data unavailable.</p>
      </section>
    );
  }

  return (
    <section className="stack-gap">
      <div className="card page-intro">
        <h1>Admin Panel</h1>
        <p>Global view across users, professional approvals, requests, and support operations.</p>
      </div>

      <div className="stats-grid">
        <StatCard label="Total Users" value={stats.users} hint="All platform accounts" />
        <StatCard label="Professionals" value={stats.professionals} hint="Registered professionals" />
        <StatCard label="Pending Approvals" value={stats.pendingProfessionals} hint="Need admin action" />
        <StatCard label="Total Requests" value={stats.requests} hint="Hiring workflow records" />
        <StatCard label="Support Tickets" value={stats.tickets} hint="Platform support queue" />
      </div>
    </section>
  );
}

export default AdminPanelPage;

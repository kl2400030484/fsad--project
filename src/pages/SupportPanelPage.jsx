import { useEffect, useMemo, useState } from "react";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getTickets } from "../api/ticketService";
import { TICKET_STATUS } from "../utils/constants";
import { formatDateTime } from "../utils/helpers";

function SupportPanelPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    async function loadTickets() {
      setLoading(true);
      try {
        const data = await getTickets({ role: user.role, userId: user.id });
        setTickets(data);
      } catch (error) {
        showToast(error.message || "Unable to load support dashboard.", "error");
      } finally {
        setLoading(false);
      }
    }
    loadTickets();
  }, [showToast, user.id, user.role]);

  const stats = useMemo(
    () => ({
      open: tickets.filter((entry) => entry.status === TICKET_STATUS.OPEN).length,
      inProgress: tickets.filter((entry) => entry.status === TICKET_STATUS.IN_PROGRESS).length,
      resolved: tickets.filter((entry) => entry.status === TICKET_STATUS.RESOLVED).length,
      highPriority: tickets.filter((entry) => entry.priority === "HIGH").length,
    }),
    [tickets]
  );

  if (loading) {
    return <Loader text="Loading support panel..." />;
  }

  return (
    <section className="stack-gap">
      <div className="card page-intro">
        <h1>Support Panel</h1>
        <p>Track ticket pipeline and close issues quickly.</p>
      </div>

      <div className="stats-grid">
        <StatCard label="Open Tickets" value={stats.open} hint="New incoming support issues" />
        <StatCard label="In Progress" value={stats.inProgress} hint="Currently investigated" />
        <StatCard label="Resolved" value={stats.resolved} hint="Closed this cycle" />
        <StatCard label="High Priority" value={stats.highPriority} hint="Requires urgent action" />
      </div>

      <div className="card">
        <h3>Latest Tickets</h3>
        {tickets.length === 0 ? (
          <EmptyState title="No tickets assigned" description="No support requests are currently assigned." />
        ) : (
          <div className="stack-gap">
            {tickets.slice(0, 5).map((ticket) => (
              <article className="list-item" key={ticket.id}>
                <div className="split-row">
                  <div>
                    <h4>{ticket.subject}</h4>
                    <p className="muted-text">
                      {ticket.raisedByName} • Priority: {ticket.priority}
                    </p>
                  </div>
                  <StatusBadge status={ticket.status} />
                </div>
                <p>{ticket.description}</p>
                <p className="muted-text">Updated: {formatDateTime(ticket.updatedAt)}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default SupportPanelPage;

import { useEffect, useMemo, useState } from "react";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getTickets, updateTicketStatus } from "../api/ticketService";
import { TICKET_STATUS } from "../utils/constants";
import { formatDateTime } from "../utils/helpers";

function SupportTicketsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [updatingId, setUpdatingId] = useState("");

  const loadTickets = async () => {
    setLoading(true);
    try {
      const data = await getTickets({ role: user.role, userId: user.id });
      setTickets(data);
    } catch (error) {
      showToast(error.message || "Unable to load support tickets.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id, user.role]);

  const filteredTickets = useMemo(() => {
    if (statusFilter === "ALL") {
      return tickets;
    }
    return tickets.filter((ticket) => ticket.status === statusFilter);
  }, [statusFilter, tickets]);

  const setStatus = async (ticketId, status) => {
    setUpdatingId(ticketId);
    try {
      await updateTicketStatus(ticketId, status, user.id);
      showToast(`Ticket moved to ${status}.`, "success");
      loadTickets();
    } catch (error) {
      showToast(error.message || "Could not update ticket status.", "error");
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <section className="stack-gap">
      <div className="card page-intro split-row">
        <div>
          <h1>View Tickets</h1>
          <p>Update ticket status and mark items as resolved.</p>
        </div>
        <select className="input status-filter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="ALL">All Statuses</option>
          {Object.values(TICKET_STATUS).map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {loading ? <Loader text="Loading support tickets..." /> : null}

      {!loading && filteredTickets.length === 0 ? (
        <EmptyState title="No tickets found" description="No tickets match the selected status filter." />
      ) : null}

      <div className="stack-gap">
        {filteredTickets.map((ticket) => (
          <article className="card" key={ticket.id}>
            <div className="split-row">
              <div>
                <h3>{ticket.subject}</h3>
                <p className="muted-text">
                  Raised by: {ticket.raisedByName} ({ticket.raisedByRole}) • Priority: {ticket.priority}
                </p>
              </div>
              <StatusBadge status={ticket.status} />
            </div>

            <p>{ticket.description}</p>
            <p className="muted-text">Updated: {formatDateTime(ticket.updatedAt)}</p>

            <div className="button-row">
              <button
                type="button"
                className="btn btn-outline"
                disabled={updatingId === ticket.id}
                onClick={() => setStatus(ticket.id, TICKET_STATUS.OPEN)}
              >
                Reopen
              </button>
              <button
                type="button"
                className="btn btn-outline"
                disabled={updatingId === ticket.id}
                onClick={() => setStatus(ticket.id, TICKET_STATUS.IN_PROGRESS)}
              >
                Update Status
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={updatingId === ticket.id}
                onClick={() => setStatus(ticket.id, TICKET_STATUS.RESOLVED)}
              >
                Mark Resolved
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default SupportTicketsPage;

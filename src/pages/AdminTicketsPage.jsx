import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getTickets, updateTicketStatus } from "../api/ticketService";
import { TICKET_STATUS } from "../utils/constants";
import { formatDateTime } from "../utils/helpers";

function AdminTicketsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  const loadTickets = async () => {
    setLoading(true);
    try {
      const data = await getTickets({ role: user.role, userId: user.id });
      setTickets(data);
    } catch (error) {
      showToast(error.message || "Unable to load tickets.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id, user.role]);

  const handleStatusChange = async (ticketId, status) => {
    setUpdatingId(ticketId);
    try {
      await updateTicketStatus(ticketId, status, user.id);
      showToast(`Ticket updated to ${status}.`, "success");
      loadTickets();
    } catch (error) {
      showToast(error.message || "Unable to update ticket.", "error");
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <section className="stack-gap">
      <div className="card page-intro">
        <h1>Tickets View</h1>
        <p>Monitor support tickets and update status when needed.</p>
      </div>

      <div className="card">
        {loading ? <Loader text="Loading tickets..." /> : null}
        {!loading && tickets.length === 0 ? (
          <EmptyState title="No tickets in queue" description="No support tickets are available right now." />
        ) : null}

        {!loading && tickets.length > 0 ? (
          <div className="stack-gap">
            {tickets.map((ticket) => (
              <article className="list-item" key={ticket.id}>
                <div className="split-row">
                  <div>
                    <h4>{ticket.subject}</h4>
                    <p className="muted-text">
                      {ticket.raisedByName} ({ticket.raisedByRole}) • Priority: {ticket.priority}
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
                    onClick={() => handleStatusChange(ticket.id, TICKET_STATUS.IN_PROGRESS)}
                  >
                    Move In Progress
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={updatingId === ticket.id}
                    onClick={() => handleStatusChange(ticket.id, TICKET_STATUS.RESOLVED)}
                  >
                    Mark Resolved
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default AdminTicketsPage;

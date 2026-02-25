import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { createTicket, getTickets } from "../api/ticketService";
import { PRIORITY } from "../utils/constants";
import { formatDateTime } from "../utils/helpers";

function RaiseTicketPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    subject: "",
    description: "",
    priority: PRIORITY.MEDIUM,
  });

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

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await createTicket({
        userId: user.id,
        ...form,
      });
      setForm({
        subject: "",
        description: "",
        priority: PRIORITY.MEDIUM,
      });
      showToast("Support ticket submitted.", "success");
      loadTickets();
    } catch (error) {
      showToast(error.message || "Could not submit ticket.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="stack-gap">
      <div className="card page-intro">
        <h1>Raise Support Ticket</h1>
        <p>Report issues, ask questions, and track support resolution status.</p>
      </div>

      <form className="card form-grid" onSubmit={onSubmit}>
        <label className="field-label full-width">
          Subject
          <input className="input" name="subject" value={form.subject} onChange={onChange} required />
        </label>
        <label className="field-label full-width">
          Description
          <textarea
            className="input textarea"
            name="description"
            value={form.description}
            onChange={onChange}
            rows={4}
            required
          />
        </label>
        <label className="field-label">
          Priority
          <select className="input" name="priority" value={form.priority} onChange={onChange}>
            {Object.values(PRIORITY).map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>
        <div className="button-row align-end">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Submitting..." : "Submit Ticket"}
          </button>
        </div>
      </form>

      <div className="card">
        <h3>My Tickets</h3>
        {loading ? <Loader text="Loading tickets..." /> : null}
        {!loading && tickets.length === 0 ? (
          <EmptyState title="No tickets yet" description="Create your first ticket when you need support." />
        ) : null}

        {!loading && tickets.length > 0 ? (
          <div className="stack-gap">
            {tickets.map((ticket) => (
              <article key={ticket.id} className="list-item">
                <div className="split-row">
                  <div>
                    <h4>{ticket.subject}</h4>
                    <p className="muted-text">
                      Priority: {ticket.priority} • Updated: {formatDateTime(ticket.updatedAt)}
                    </p>
                  </div>
                  <StatusBadge status={ticket.status} />
                </div>
                <p>{ticket.description}</p>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default RaiseTicketPage;

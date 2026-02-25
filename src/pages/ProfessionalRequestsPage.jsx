import { useEffect, useMemo, useState } from "react";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getRequestsForProfessional, updateRequestStatus } from "../api/requestService";
import { REQUEST_STATUS } from "../utils/constants";
import { formatCurrency, formatDate } from "../utils/helpers";

function ProfessionalRequestsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const loadRequests = async () => {
    setLoading(true);
    try {
      const data = await getRequestsForProfessional(user.id);
      setRequests(data);
    } catch (error) {
      showToast(error.message || "Unable to fetch requests.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  const filtered = useMemo(() => {
    if (statusFilter === "ALL") {
      return requests;
    }
    return requests.filter((request) => request.status === statusFilter);
  }, [requests, statusFilter]);

  const handleStatusUpdate = async (requestId, nextStatus) => {
    try {
      await updateRequestStatus(requestId, nextStatus);
      showToast(`Request ${nextStatus.toLowerCase()}.`, "success");
      loadRequests();
    } catch (error) {
      showToast(error.message || "Unable to update request.", "error");
    }
  };

  return (
    <section className="stack-gap">
      <div className="card page-intro split-row">
        <div>
          <h1>Requests Management</h1>
          <p>Accept or reject client requests and monitor workflow status.</p>
        </div>
        <select className="input status-filter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="ALL">All Statuses</option>
          {Object.values(REQUEST_STATUS).map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {loading ? <Loader text="Loading requests..." /> : null}

      {!loading && filtered.length === 0 ? (
        <EmptyState
          title="No requests available"
          description="You have no requests under the selected filter right now."
        />
      ) : null}

      <div className="stack-gap">
        {filtered.map((request) => (
          <article className="card request-card" key={request.id}>
            <div className="split-row">
              <div>
                <h3>{request.title}</h3>
                <p className="muted-text">Client: {request.userName}</p>
              </div>
              <StatusBadge status={request.status} />
            </div>

            <p>{request.description}</p>
            <div className="meta-grid">
              <p>Budget: {formatCurrency(request.budget)}</p>
              <p>Timeline: {request.timeline}</p>
              <p>Updated: {formatDate(request.updatedAt)}</p>
            </div>

            {request.status === REQUEST_STATUS.PENDING ? (
              <div className="button-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleStatusUpdate(request.id, REQUEST_STATUS.ACCEPTED)}
                >
                  Accept
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => handleStatusUpdate(request.id, REQUEST_STATUS.REJECTED)}
                >
                  Reject
                </button>
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}

export default ProfessionalRequestsPage;

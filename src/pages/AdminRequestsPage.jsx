import { useEffect, useMemo, useState } from "react";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useToast } from "../context/ToastContext";
import { getAllRequests } from "../api/requestService";
import { REQUEST_STATUS } from "../utils/constants";
import { formatCurrency, formatDate } from "../utils/helpers";

function AdminRequestsPage() {
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    async function loadRequests() {
      setLoading(true);
      try {
        const data = await getAllRequests();
        setRequests(data);
      } catch (error) {
        showToast(error.message || "Unable to load request data.", "error");
      } finally {
        setLoading(false);
      }
    }
    loadRequests();
  }, [showToast]);

  const filteredRequests = useMemo(() => {
    if (statusFilter === "ALL") {
      return requests;
    }
    return requests.filter((request) => request.status === statusFilter);
  }, [requests, statusFilter]);

  return (
    <section className="stack-gap">
      <div className="card page-intro split-row">
        <div>
          <h1>Requests View</h1>
          <p>Platform-wide visibility into hiring requests and current lifecycle stage.</p>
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

      <div className="card">
        {loading ? <Loader text="Loading requests..." /> : null}
        {!loading && filteredRequests.length === 0 ? (
          <EmptyState title="No requests found" description="There are no requests in this status category." />
        ) : null}

        {!loading && filteredRequests.length > 0 ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Client</th>
                  <th>Professional</th>
                  <th>Budget</th>
                  <th>Status</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => (
                  <tr key={request.id}>
                    <td>{request.title}</td>
                    <td>{request.userName}</td>
                    <td>{request.professionalName}</td>
                    <td>{formatCurrency(request.budget)}</td>
                    <td>
                      <StatusBadge status={request.status} />
                    </td>
                    <td>{formatDate(request.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default AdminRequestsPage;

import { useEffect, useMemo, useState } from "react";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { addReview, getMyRequests, markRequestCompleted } from "../api/requestService";
import { REQUEST_STATUS } from "../utils/constants";
import { formatDate, formatCurrency } from "../utils/helpers";

function MyRequestsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [reviewDrafts, setReviewDrafts] = useState({});

  const loadRequests = async () => {
    setLoading(true);
    try {
      const data = await getMyRequests(user.id);
      setRequests(data);
    } catch (error) {
      showToast(error.message || "Unable to load requests.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  const filteredRequests = useMemo(() => {
    if (statusFilter === "ALL") {
      return requests;
    }
    return requests.filter((request) => request.status === statusFilter);
  }, [requests, statusFilter]);

  const handleComplete = async (requestId) => {
    try {
      await markRequestCompleted(requestId, user.id);
      showToast("Request marked as completed.", "success");
      loadRequests();
    } catch (error) {
      showToast(error.message || "Could not mark request completed.", "error");
    }
  };

  const handleReviewChange = (requestId, field, value) => {
    setReviewDrafts((prev) => ({
      ...prev,
      [requestId]: {
        rating: prev[requestId]?.rating || 5,
        comment: prev[requestId]?.comment || "",
        [field]: value,
      },
    }));
  };

  const handleReviewSubmit = async (requestId) => {
    const draft = reviewDrafts[requestId] || { rating: 5, comment: "" };
    try {
      await addReview({
        requestId,
        userId: user.id,
        rating: Number(draft.rating),
        comment: draft.comment,
      });
      showToast("Review submitted successfully.", "success");
      setReviewDrafts((prev) => {
        const next = { ...prev };
        delete next[requestId];
        return next;
      });
      loadRequests();
    } catch (error) {
      showToast(error.message || "Review submission failed.", "error");
    }
  };

  return (
    <section className="stack-gap">
      <div className="card page-intro split-row">
        <div>
          <h1>My Requests</h1>
          <p>Track all hiring requests and submit reviews once jobs are complete.</p>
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

      {loading ? <Loader text="Loading your requests..." /> : null}

      {!loading && filteredRequests.length === 0 ? (
        <EmptyState
          title="No requests to show"
          description="You have not created any requests for the selected filter yet."
        />
      ) : null}

      <div className="stack-gap">
        {filteredRequests.map((request) => {
          const draft = reviewDrafts[request.id] || { rating: 5, comment: "" };
          return (
            <article className="card request-card" key={request.id}>
              <div className="split-row">
                <div>
                  <h3>{request.title}</h3>
                  <p className="muted-text">
                    {request.professionalName} • {request.professionalHeadline}
                  </p>
                </div>
                <StatusBadge status={request.status} />
              </div>

              <p>{request.description}</p>
              <div className="meta-grid">
                <p>Budget: {formatCurrency(request.budget)}</p>
                <p>Timeline: {request.timeline}</p>
                <p>Updated: {formatDate(request.updatedAt)}</p>
              </div>

              <div className="button-row">
                {request.status === REQUEST_STATUS.ACCEPTED ? (
                  <button type="button" className="btn btn-primary" onClick={() => handleComplete(request.id)}>
                    Mark Completed
                  </button>
                ) : null}
              </div>

              {request.status === REQUEST_STATUS.COMPLETED && !request.review ? (
                <div className="review-box">
                  <h4>Leave Review</h4>
                  <div className="review-fields">
                    <select
                      className="input"
                      value={draft.rating}
                      onChange={(e) => handleReviewChange(request.id, "rating", e.target.value)}
                    >
                      <option value={5}>5 - Excellent</option>
                      <option value={4}>4 - Very Good</option>
                      <option value={3}>3 - Good</option>
                      <option value={2}>2 - Fair</option>
                      <option value={1}>1 - Poor</option>
                    </select>
                    <textarea
                      className="input textarea"
                      rows={3}
                      placeholder="Share your feedback"
                      value={draft.comment}
                      onChange={(e) => handleReviewChange(request.id, "comment", e.target.value)}
                    />
                    <button type="button" className="btn btn-primary" onClick={() => handleReviewSubmit(request.id)}>
                      Submit Review
                    </button>
                  </div>
                </div>
              ) : null}

              {request.review ? (
                <div className="review-box">
                  <p>
                    <strong>Review:</strong> {request.review.rating}/5 - {request.review.comment || "No comment"}
                  </p>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default MyRequestsPage;

import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getMyJobs } from "../api/requestService";
import { formatCurrency, formatDate } from "../utils/helpers";

function ProfessionalJobsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadJobs() {
      setLoading(true);
      try {
        const data = await getMyJobs(user.id);
        setJobs(data);
      } catch (error) {
        showToast(error.message || "Unable to load jobs.", "error");
      } finally {
        setLoading(false);
      }
    }
    loadJobs();
  }, [showToast, user.id]);

  return (
    <section className="stack-gap">
      <div className="card page-intro">
        <h1>My Jobs</h1>
        <p>Track accepted and completed projects assigned to you.</p>
      </div>

      {loading ? <Loader text="Loading jobs..." /> : null}

      {!loading && jobs.length === 0 ? (
        <EmptyState title="No active jobs yet" description="Accept incoming requests to populate your jobs board." />
      ) : null}

      <div className="stack-gap">
        {jobs.map((job) => (
          <article className="card request-card" key={job.id}>
            <div className="split-row">
              <div>
                <h3>{job.title}</h3>
                <p className="muted-text">Client: {job.userName}</p>
              </div>
              <StatusBadge status={job.status} />
            </div>
            <p>{job.description}</p>
            <div className="meta-grid">
              <p>Budget: {formatCurrency(job.budget)}</p>
              <p>Timeline: {job.timeline}</p>
              <p>Last Updated: {formatDate(job.updatedAt)}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default ProfessionalJobsPage;

import { useEffect, useState } from "react";
import Loader from "../components/Loader";
import StatCard from "../components/StatCard";
import EmptyState from "../components/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getProfessionalStats } from "../api/professionalService";
import { getMyJobs } from "../api/requestService";
import { formatCurrency, formatDate } from "../utils/helpers";

function ProfessionalEarningsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [statsData, jobsData] = await Promise.all([getProfessionalStats(user.id), getMyJobs(user.id)]);
        setStats(statsData);
        setJobs(jobsData);
      } catch (error) {
        showToast(error.message || "Unable to load earnings dashboard.", "error");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [showToast, user.id]);

  if (loading) {
    return <Loader text="Loading earnings and stats..." />;
  }

  if (!stats) {
    return <EmptyState title="Stats unavailable" description="Professional metrics could not be loaded." />;
  }

  return (
    <section className="stack-gap">
      <div className="card page-intro">
        <h1>Earnings & Stats</h1>
        <p>Performance overview with request funnel and delivered value.</p>
      </div>

      <div className="stats-grid">
        <StatCard label="Total Earnings" value={formatCurrency(stats.earnings)} hint="From completed jobs" />
        <StatCard label="Pending Requests" value={stats.pending} hint="Awaiting your action" />
        <StatCard label="Accepted Jobs" value={stats.accepted} hint="In active execution" />
        <StatCard label="Completed Jobs" value={stats.completed} hint="Successfully delivered" />
        <StatCard label="Profile Rating" value={`${stats.rating}/5`} hint="Based on user reviews" />
      </div>

      <div className="card">
        <h3>Recent Jobs</h3>
        {jobs.length === 0 ? (
          <EmptyState title="No jobs yet" description="Accept requests to start building your earnings timeline." />
        ) : (
          <div className="stack-gap">
            {jobs.slice(0, 5).map((job) => (
              <article key={job.id} className="list-item">
                <div className="split-row">
                  <h4>{job.title}</h4>
                  <p>{formatCurrency(job.budget)}</p>
                </div>
                <p className="muted-text">
                  {job.userName} • {job.status} • {formatDate(job.updatedAt)}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default ProfessionalEarningsPage;

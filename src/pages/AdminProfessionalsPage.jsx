import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useToast } from "../context/ToastContext";
import { getProfessionals, updateProfessionalStatus } from "../api/professionalService";
import { PROFESSIONAL_STATUS } from "../utils/constants";

function AdminProfessionalsPage() {
  const { showToast } = useToast();
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadProfessionals = async () => {
    setLoading(true);
    try {
      const data = await getProfessionals({ includeAll: true });
      setProfessionals(data);
    } catch (error) {
      showToast(error.message || "Unable to load professionals.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfessionals();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setStatus = async (professionalId, status) => {
    try {
      await updateProfessionalStatus(professionalId, status);
      showToast(`Professional marked as ${status}.`, "success");
      loadProfessionals();
    } catch (error) {
      showToast(error.message || "Status update failed.", "error");
    }
  };

  return (
    <section className="stack-gap">
      <div className="card page-intro">
        <h1>Professionals Management</h1>
        <p>Approve pending professionals or block accounts that violate platform standards.</p>
      </div>

      {loading ? <Loader text="Loading professionals..." /> : null}

      {!loading && professionals.length === 0 ? (
        <EmptyState title="No professional records" description="No professional profiles available." />
      ) : null}

      <div className="grid cards-2">
        {professionals.map((professional) => (
          <article className="card" key={professional.id}>
            <div className="split-row">
              <h3>{professional.userName}</h3>
              <StatusBadge status={professional.status} />
            </div>
            <p className="muted-text">{professional.headline}</p>
            <p>{professional.about || "No about section yet."}</p>
            <div className="chips-wrap">
              {professional.skills.map((skill) => (
                <span className="chip" key={skill}>
                  {skill}
                </span>
              ))}
            </div>
            <div className="button-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setStatus(professional.id, PROFESSIONAL_STATUS.APPROVED)}
              >
                Approve
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setStatus(professional.id, PROFESSIONAL_STATUS.BLOCKED)}
              >
                Block
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default AdminProfessionalsPage;

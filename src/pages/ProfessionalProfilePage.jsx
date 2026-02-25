import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import { useToast } from "../context/ToastContext";
import { getProfessionalById } from "../api/professionalService";

function ProfessionalProfilePage() {
  const { professionalId } = useParams();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [professional, setProfessional] = useState(null);

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      try {
        const data = await getProfessionalById(professionalId);
        setProfessional(data);
      } catch (error) {
        showToast(error.message || "Unable to load professional profile.", "error");
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [professionalId, showToast]);

  if (loading) {
    return <Loader text="Loading professional profile..." />;
  }

  if (!professional) {
    return <EmptyState title="Profile unavailable" description="This professional profile could not be found." />;
  }

  return (
    <section className="stack-gap">
      <div className="card page-intro">
        <div className="split-row">
          <div>
            <h1>{professional.userName}</h1>
            <p>{professional.headline}</p>
          </div>
          <StatusBadge status={professional.status} />
        </div>
      </div>

      <div className="card profile-grid">
        <div>
          <p className="small-label">Location</p>
          <h3>{professional.location || "-"}</h3>
        </div>
        <div>
          <p className="small-label">Hourly Rate</p>
          <h3>${professional.hourlyRate}/hr</h3>
        </div>
        <div>
          <p className="small-label">Rating</p>
          <h3>
            {professional.rating}/5 ({professional.reviewsCount} reviews)
          </h3>
        </div>
        <div>
          <p className="small-label">Availability</p>
          <h3>{professional.availability}</h3>
        </div>
        <div className="full-width">
          <p className="small-label">About</p>
          <p>{professional.about || "No description available."}</p>
        </div>
        <div className="full-width">
          <p className="small-label">Skills</p>
          <div className="chips-wrap">
            {professional.skills.map((skill) => (
              <span className="chip" key={skill}>
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Services</h3>
        {professional.services.length === 0 ? (
          <p className="muted-text">No services listed yet.</p>
        ) : (
          <div className="grid cards-2">
            {professional.services.map((service) => (
              <article className="service-item" key={service.id}>
                <div className="split-row">
                  <h4>{service.title}</h4>
                  <p>${service.price}</p>
                </div>
                <p className="muted-text">{service.description}</p>
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="button-row">
        <Link to={`/user/hire/${professional.id}`} className="btn btn-primary">
          Hire This Professional
        </Link>
        <Link to="/user/search-professionals" className="btn btn-outline">
          Back To Search
        </Link>
      </div>
    </section>
  );
}

export default ProfessionalProfilePage;

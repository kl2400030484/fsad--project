import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { getProfessionals } from "../api/professionalService";
import { useToast } from "../context/ToastContext";

function SearchProfessionalsPage() {
  const { showToast } = useToast();
  const [filters, setFilters] = useState({
    query: "",
    skill: "",
    minRate: "",
    maxRate: "",
  });
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProfessionals = async (activeFilters = filters) => {
    setLoading(true);
    try {
      const data = await getProfessionals(activeFilters);
      setProfessionals(data);
    } catch (error) {
      showToast(error.message || "Unable to fetch professionals.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfessionals();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onChange = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = (event) => {
    event.preventDefault();
    fetchProfessionals(filters);
  };

  return (
    <section className="stack-gap">
      <div className="card page-intro">
        <h1>Search Professionals</h1>
        <p>Find approved experts by skill, hourly rate, or project domain.</p>
      </div>

      <form className="card filters-grid" onSubmit={onSubmit}>
        <input
          className="input"
          name="query"
          placeholder="Search by name, headline, keyword"
          value={filters.query}
          onChange={onChange}
        />
        <input className="input" name="skill" placeholder="Skill filter" value={filters.skill} onChange={onChange} />
        <input
          className="input"
          name="minRate"
          type="number"
          min="0"
          placeholder="Min $/hr"
          value={filters.minRate}
          onChange={onChange}
        />
        <input
          className="input"
          name="maxRate"
          type="number"
          min="0"
          placeholder="Max $/hr"
          value={filters.maxRate}
          onChange={onChange}
        />
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>

      {loading ? <Loader text="Finding professionals..." /> : null}

      {!loading && professionals.length === 0 ? (
        <EmptyState
          title="No professionals found"
          description="Try different keywords or adjust your hourly rate filters."
        />
      ) : null}

      <div className="grid cards-2">
        {professionals.map((professional) => (
          <article className="card" key={professional.id}>
            <div className="split-row">
              <h3>{professional.userName}</h3>
              <StatusBadge status={professional.status} />
            </div>
            <p className="muted-text">{professional.headline}</p>
            <p>{professional.about}</p>

            <div className="chips-wrap">
              {professional.skills.map((skill) => (
                <span className="chip" key={skill}>
                  {skill}
                </span>
              ))}
            </div>

            <div className="split-row">
              <p>${professional.hourlyRate}/hr</p>
              <p>{professional.rating} / 5</p>
            </div>

            <div className="button-row">
              <Link to={`/user/professionals/${professional.id}`} className="btn btn-outline">
                View Profile
              </Link>
              <Link to={`/user/hire/${professional.id}`} className="btn btn-primary">
                Send Hire Request
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default SearchProfessionalsPage;

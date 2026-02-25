import { Link } from "react-router-dom";

const roleHighlights = [
  {
    title: "Client Hiring Console",
    description: "Search verified professionals, send requests, track every status from one screen.",
  },
  {
    title: "Professional Workspace",
    description: "Manage incoming requests, service listings, jobs, and earnings in real time.",
  },
  {
    title: "Admin + Support Operations",
    description: "Control approvals, monitor workflows, and resolve tickets with role-based dashboards.",
  },
];

function HomePage() {
  return (
    <section className="landing-page">
      <div className="hero-card">
        <p className="eyebrow">UNSTOP-STYLE HIRING PLATFORM</p>
        <h1>
          Hire Better. <span>Deliver Faster.</span> Operate Smarter.
        </h1>
        <p>
          EaseHire is a role-driven hiring experience for clients, professionals, admins, and support teams. This frontend
          MVP simulates production workflows with API-ready service abstractions.
        </p>
        <div className="hero-actions">
          <Link to="/login" className="btn btn-primary">
            Login To Dashboard
          </Link>
          <Link to="/signup" className="btn btn-outline">
            Create Account
          </Link>
        </div>
      </div>

      <div className="grid cards-3">
        {roleHighlights.map((item) => (
          <article className="card feature-card" key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default HomePage;

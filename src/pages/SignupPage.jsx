import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ROLES } from "../utils/constants";

function getRouteByRole(role) {
  return role === ROLES.PROFESSIONAL ? "/professional/profile/edit" : "/user/search-professionals";
}

function SignupPage() {
  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: ROLES.USER,
  });
  const [loading, setLoading] = useState(false);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const session = await signup(form);
      showToast(`Account created for ${session.user.name}.`, "success");
      navigate(getRouteByRole(session.user.role), { replace: true });
    } catch (error) {
      showToast(error.message || "Unable to create account.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-wrap">
      <form className="card auth-card" onSubmit={onSubmit}>
        <h2>Create EaseHire Account</h2>
        <p className="muted-text">Signup is available for Client and Professional roles in this mock flow.</p>

        <label className="field-label">
          Full Name
          <input className="input" name="name" value={form.name} onChange={onChange} required />
        </label>

        <label className="field-label">
          Email
          <input className="input" type="email" name="email" value={form.email} onChange={onChange} required />
        </label>

        <label className="field-label">
          Password
          <input
            className="input"
            type="password"
            name="password"
            value={form.password}
            onChange={onChange}
            required
            minLength={6}
          />
        </label>

        <label className="field-label">
          Role
          <select className="input" name="role" value={form.role} onChange={onChange}>
            <option value={ROLES.USER}>USER (Client)</option>
            <option value={ROLES.PROFESSIONAL}>PROFESSIONAL</option>
          </select>
        </label>

        <button type="submit" className="btn btn-primary full-width" disabled={loading}>
          {loading ? "Creating account..." : "Create Account"}
        </button>

        <p className="auth-footnote">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </form>
    </section>
  );
}

export default SignupPage;

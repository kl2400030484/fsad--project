import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ROLES } from "../utils/constants";

const roleOptions = [ROLES.ADMIN, ROLES.USER, ROLES.PROFESSIONAL, ROLES.SUPPORT];

const defaultEmails = {
  [ROLES.ADMIN]: "admin@easehire.com",
  [ROLES.USER]: "user@easehire.com",
  [ROLES.PROFESSIONAL]: "professional@easehire.com",
  [ROLES.SUPPORT]: "support@easehire.com",
};

function getRouteByRole(role) {
  switch (role) {
    case ROLES.ADMIN:
      return "/admin";
    case ROLES.PROFESSIONAL:
      return "/professional/requests";
    case ROLES.SUPPORT:
      return "/support/tickets";
    case ROLES.USER:
    default:
      return "/user/search-professionals";
  }
}

function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    role: ROLES.USER,
    email: defaultEmails[ROLES.USER],
    password: "password123",
  });
  const [loading, setLoading] = useState(false);

  const targetPath = useMemo(() => location.state?.from || getRouteByRole(form.role), [form.role, location.state]);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => {
      if (name === "role") {
        return { ...prev, role: value, email: defaultEmails[value] || prev.email };
      }
      return { ...prev, [name]: value };
    });
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const session = await login(form);
      showToast(`Welcome back, ${session.user.name}.`, "success");
      navigate(targetPath, { replace: true });
    } catch (error) {
      showToast(error.message || "Unable to login.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-wrap">
      <form className="card auth-card" onSubmit={onSubmit}>
        <h2>Login To EaseHire</h2>
        <p className="muted-text">Select role and use mock credentials to simulate authentication.</p>

        <label className="field-label">
          Role
          <select name="role" value={form.role} onChange={onChange} className="input">
            {roleOptions.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </label>

        <label className="field-label">
          Email
          <input name="email" value={form.email} onChange={onChange} className="input" type="email" required />
        </label>

        <label className="field-label">
          Password
          <input
            name="password"
            value={form.password}
            onChange={onChange}
            className="input"
            type="password"
            required
            minLength={6}
          />
        </label>

        <button type="submit" className="btn btn-primary full-width" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="auth-footnote">
          New here? <Link to="/signup">Create your account</Link>
        </p>
      </form>
    </section>
  );
}

export default LoginPage;

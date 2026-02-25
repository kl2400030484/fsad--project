import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getProfessionalById } from "../api/professionalService";
import { sendHireRequest } from "../api/requestService";

function HireRequestPage() {
  const { professionalId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [professional, setProfessional] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    budget: "",
    timeline: "",
  });

  useEffect(() => {
    async function loadProfessional() {
      setLoading(true);
      try {
        const data = await getProfessionalById(professionalId);
        setProfessional(data);
      } catch (error) {
        showToast(error.message || "Unable to load professional details.", "error");
      } finally {
        setLoading(false);
      }
    }
    loadProfessional();
  }, [professionalId, showToast]);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (Number(form.budget) <= 0) {
      showToast("Budget must be greater than zero.", "warning");
      return;
    }
    setSaving(true);
    try {
      await sendHireRequest({
        userId: user.id,
        professionalId,
        ...form,
      });
      showToast("Hire request submitted successfully.", "success");
      navigate("/user/my-requests");
    } catch (error) {
      showToast(error.message || "Could not submit hire request.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader text="Preparing hire request form..." />;
  }

  if (!professional) {
    return (
      <section className="card">
        <p>Professional details not found.</p>
      </section>
    );
  }

  return (
    <section className="card form-card">
      <h1>Send Hire Request</h1>
      <p className="muted-text">
        Requesting <strong>{professional.userName}</strong> for your project.
      </p>

      <form className="form-grid" onSubmit={onSubmit}>
        <label className="field-label full-width">
          Project Title
          <input className="input" name="title" value={form.title} onChange={onChange} required />
        </label>

        <label className="field-label full-width">
          Description
          <textarea
            className="input textarea"
            name="description"
            value={form.description}
            onChange={onChange}
            rows={5}
            required
          />
        </label>

        <label className="field-label">
          Budget (USD)
          <input className="input" type="number" min="1" name="budget" value={form.budget} onChange={onChange} required />
        </label>

        <label className="field-label">
          Timeline
          <input className="input" name="timeline" value={form.timeline} onChange={onChange} required />
        </label>

        <div className="button-row full-width">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Sending..." : "Send Request"}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

export default HireRequestPage;

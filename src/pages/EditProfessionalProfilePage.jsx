import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getProfessionalByUserId, updateProfessionalProfile } from "../api/professionalService";

function EditProfessionalProfilePage() {
  const { user, updateSessionUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    location: "",
    bio: "",
    headline: "",
    about: "",
    skills: "",
    hourlyRate: "",
    availability: "AVAILABLE",
  });

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      try {
        const data = await getProfessionalByUserId(user.id);
        setForm({
          name: data.userName || "",
          phone: data.phone || "",
          location: data.location || "",
          bio: data.bio || "",
          headline: data.headline || "",
          about: data.about || "",
          skills: data.skills.join(", "),
          hourlyRate: data.hourlyRate || "",
          availability: data.availability || "AVAILABLE",
        });
      } catch (error) {
        showToast(error.message || "Unable to load professional profile.", "error");
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [showToast, user.id]);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!form.headline.trim() || !form.hourlyRate) {
      showToast("Headline and hourly rate are required.", "warning");
      return;
    }

    setSaving(true);
    try {
      const updated = await updateProfessionalProfile(user.id, form);
      updateSessionUser({
        ...user,
        name: updated.userName,
        phone: updated.phone,
        location: updated.location,
        bio: updated.bio,
      });
      showToast("Professional profile updated.", "success");
      navigate("/profile");
    } catch (error) {
      showToast(error.message || "Unable to save professional profile.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader text="Loading professional editor..." />;
  }

  return (
    <section className="card form-card">
      <h1>Edit Professional Profile</h1>
      <p className="muted-text">This information will appear on your public professional profile.</p>

      <form className="form-grid" onSubmit={onSubmit}>
        <label className="field-label">
          Name
          <input className="input" name="name" value={form.name} onChange={onChange} required />
        </label>
        <label className="field-label">
          Phone
          <input className="input" name="phone" value={form.phone} onChange={onChange} />
        </label>
        <label className="field-label">
          Location
          <input className="input" name="location" value={form.location} onChange={onChange} />
        </label>
        <label className="field-label">
          Hourly Rate (USD)
          <input
            className="input"
            type="number"
            min="1"
            name="hourlyRate"
            value={form.hourlyRate}
            onChange={onChange}
            required
          />
        </label>

        <label className="field-label full-width">
          Headline
          <input className="input" name="headline" value={form.headline} onChange={onChange} required />
        </label>

        <label className="field-label full-width">
          About
          <textarea className="input textarea" name="about" value={form.about} onChange={onChange} rows={4} />
        </label>

        <label className="field-label full-width">
          Skills (comma separated)
          <input className="input" name="skills" value={form.skills} onChange={onChange} />
        </label>

        <label className="field-label">
          Availability
          <select className="input" name="availability" value={form.availability} onChange={onChange}>
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="LIMITED">LIMITED</option>
            <option value="BUSY">BUSY</option>
          </select>
        </label>

        <label className="field-label full-width">
          Bio
          <textarea className="input textarea" name="bio" value={form.bio} onChange={onChange} rows={3} />
        </label>

        <div className="button-row full-width">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : "Save Professional Profile"}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate("/profile")}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

export default EditProfessionalProfilePage;

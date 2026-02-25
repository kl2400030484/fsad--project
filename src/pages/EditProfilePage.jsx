import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getProfile, updateProfile } from "../api/userService";

function EditProfilePage() {
  const { user, updateSessionUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    location: "",
    bio: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadForm() {
      setLoading(true);
      try {
        const profile = await getProfile(user.id);
        setForm({
          name: profile.name || "",
          phone: profile.phone || "",
          location: profile.location || "",
          bio: profile.bio || "",
        });
      } catch (error) {
        showToast(error.message || "Unable to load profile form.", "error");
      } finally {
        setLoading(false);
      }
    }
    loadForm();
  }, [showToast, user.id]);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      showToast("Name is required.", "warning");
      return;
    }
    setSaving(true);
    try {
      const updated = await updateProfile(user.id, form);
      updateSessionUser({ ...user, ...updated });
      showToast("Profile updated successfully.", "success");
      navigate("/profile");
    } catch (error) {
      showToast(error.message || "Failed to save profile.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader text="Preparing profile editor..." />;
  }

  return (
    <section className="card form-card">
      <h1>Edit Profile</h1>
      <p className="muted-text">Update your account details used across EaseHire workflows.</p>

      <form onSubmit={onSubmit} className="form-grid">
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

        <label className="field-label full-width">
          Bio
          <textarea className="input textarea" name="bio" value={form.bio} onChange={onChange} rows={4} />
        </label>

        <div className="button-row full-width">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate("/profile")}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

export default EditProfilePage;

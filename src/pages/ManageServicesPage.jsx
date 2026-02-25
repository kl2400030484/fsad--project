import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { deleteProfessionalService, getProfessionalByUserId, saveProfessionalService } from "../api/professionalService";
import { formatCurrency } from "../utils/helpers";

const initialForm = {
  id: "",
  title: "",
  price: "",
  description: "",
};

function ManageServicesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(initialForm);

  const loadServices = async () => {
    setLoading(true);
    try {
      const profile = await getProfessionalByUserId(user.id);
      setServices(profile.services || []);
    } catch (error) {
      showToast(error.message || "Could not load services.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => setForm(initialForm);

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      showToast("Service title is required.", "warning");
      return;
    }
    setSaving(true);
    try {
      const nextServices = await saveProfessionalService(user.id, form);
      setServices(nextServices);
      showToast(form.id ? "Service updated." : "Service added.", "success");
      resetForm();
    } catch (error) {
      showToast(error.message || "Unable to save service.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (service) => {
    setForm({
      id: service.id,
      title: service.title,
      price: service.price,
      description: service.description,
    });
  };

  const handleDelete = async (serviceId) => {
    try {
      const nextServices = await deleteProfessionalService(user.id, serviceId);
      setServices(nextServices);
      showToast("Service removed.", "success");
      if (form.id === serviceId) {
        resetForm();
      }
    } catch (error) {
      showToast(error.message || "Unable to delete service.", "error");
    }
  };

  return (
    <section className="stack-gap">
      <div className="card page-intro">
        <h1>Add / Edit Services</h1>
        <p>Define service offerings clients can evaluate before sending hire requests.</p>
      </div>

      <form className="card form-grid" onSubmit={onSubmit}>
        <label className="field-label">
          Service Title
          <input className="input" name="title" value={form.title} onChange={onChange} required />
        </label>
        <label className="field-label">
          Price (USD)
          <input className="input" type="number" min="0" name="price" value={form.price} onChange={onChange} />
        </label>
        <label className="field-label full-width">
          Description
          <textarea className="input textarea" rows={3} name="description" value={form.description} onChange={onChange} />
        </label>
        <div className="button-row full-width">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : form.id ? "Update Service" : "Add Service"}
          </button>
          {form.id ? (
            <button type="button" className="btn btn-outline" onClick={resetForm}>
              Cancel Edit
            </button>
          ) : null}
        </div>
      </form>

      <div className="card">
        <h3>Current Services</h3>
        {loading ? <Loader text="Loading services..." /> : null}
        {!loading && services.length === 0 ? (
          <EmptyState title="No services listed" description="Add your first service to appear in user searches." />
        ) : null}

        {!loading && services.length > 0 ? (
          <div className="stack-gap">
            {services.map((service) => (
              <article className="list-item" key={service.id}>
                <div className="split-row">
                  <h4>{service.title}</h4>
                  <p>{formatCurrency(service.price)}</p>
                </div>
                <p className="muted-text">{service.description}</p>
                <div className="button-row">
                  <button type="button" className="btn btn-outline" onClick={() => handleEdit(service)}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => handleDelete(service.id)}>
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default ManageServicesPage;

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getProfile } from "../api/userService";
import { getProfessionalByUserId } from "../api/professionalService";
import { ROLES } from "../utils/constants";

function ProfilePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [professionalProfile, setProfessionalProfile] = useState(null);

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      try {
        const [userProfile, proProfile] = await Promise.all([
          getProfile(user.id),
          user.role === ROLES.PROFESSIONAL ? getProfessionalByUserId(user.id) : Promise.resolve(null),
        ]);
        setProfile(userProfile);
        setProfessionalProfile(proProfile);
      } catch (error) {
        showToast(error.message || "Failed to load profile.", "error");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [showToast, user.id, user.role]);

  if (loading) {
    return <Loader text="Loading profile..." />;
  }

  if (!profile) {
    return (
      <section className="card">
        <p>Profile not found.</p>
      </section>
    );
  }

  return (
    <section className="stack-gap">
      <div className="card page-intro">
        <h1>My Profile</h1>
        <p>Manage your account information and keep your hiring identity up to date.</p>
      </div>

      <div className="card profile-grid">
        <div>
          <p className="small-label">Name</p>
          <h3>{profile.name}</h3>
        </div>
        <div>
          <p className="small-label">Email</p>
          <h3>{profile.email}</h3>
        </div>
        <div>
          <p className="small-label">Role</p>
          <h3>{profile.role}</h3>
        </div>
        <div>
          <p className="small-label">Status</p>
          <StatusBadge status={profile.status} />
        </div>
        <div>
          <p className="small-label">Phone</p>
          <h3>{profile.phone || "-"}</h3>
        </div>
        <div>
          <p className="small-label">Location</p>
          <h3>{profile.location || "-"}</h3>
        </div>
        <div className="full-width">
          <p className="small-label">Bio</p>
          <p>{profile.bio || "No bio added yet."}</p>
        </div>
      </div>

      {professionalProfile ? (
        <div className="card profile-grid">
          <div>
            <p className="small-label">Headline</p>
            <h3>{professionalProfile.headline || "-"}</h3>
          </div>
          <div>
            <p className="small-label">Professional Status</p>
            <StatusBadge status={professionalProfile.status} />
          </div>
          <div>
            <p className="small-label">Hourly Rate</p>
            <h3>${professionalProfile.hourlyRate}/hr</h3>
          </div>
          <div>
            <p className="small-label">Availability</p>
            <h3>{professionalProfile.availability}</h3>
          </div>
          <div className="full-width">
            <p className="small-label">Skills</p>
            <div className="chips-wrap">
              {professionalProfile.skills.length > 0 ? (
                professionalProfile.skills.map((skill) => (
                  <span className="chip" key={skill}>
                    {skill}
                  </span>
                ))
              ) : (
                <p className="muted-text">No skills added.</p>
              )}
            </div>
          </div>
        </div>
      ) : null}

      <div className="button-row">
        <Link to="/profile/edit" className="btn btn-primary">
          Edit Common Profile
        </Link>
        {user.role === ROLES.PROFESSIONAL ? (
          <Link to="/professional/profile/edit" className="btn btn-outline">
            Edit Professional Profile
          </Link>
        ) : null}
      </div>
    </section>
  );
}

export default ProfilePage;

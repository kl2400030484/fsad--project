import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getUsersForAdmin, updateUserStatus } from "../api/userService";
import { USER_STATUS } from "../utils/constants";

function AdminUsersPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await getUsersForAdmin();
      setUsers(data);
    } catch (error) {
      showToast(error.message || "Unable to load users.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleBlock = async (targetUser) => {
    if (targetUser.id === user.id) {
      showToast("You cannot change your own admin status.", "warning");
      return;
    }

    const nextStatus = targetUser.status === USER_STATUS.ACTIVE ? USER_STATUS.BLOCKED : USER_STATUS.ACTIVE;
    try {
      await updateUserStatus(targetUser.id, nextStatus);
      showToast(`User status set to ${nextStatus}.`, "success");
      loadUsers();
    } catch (error) {
      showToast(error.message || "Unable to update user status.", "error");
    }
  };

  return (
    <section className="stack-gap">
      <div className="card page-intro">
        <h1>Users Management</h1>
        <p>Review user accounts and block/unblock when policy action is needed.</p>
      </div>

      <div className="card">
        {loading ? <Loader text="Loading users..." /> : null}
        {!loading && users.length === 0 ? (
          <EmptyState title="No users found" description="No account data is currently available." />
        ) : null}

        {!loading && users.length > 0 ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((entry) => (
                  <tr key={entry.id}>
                    <td>{entry.name}</td>
                    <td>{entry.email}</td>
                    <td>{entry.role}</td>
                    <td>
                      <StatusBadge status={entry.status} />
                    </td>
                    <td>
                      <button type="button" className="btn btn-outline small-btn" onClick={() => toggleBlock(entry)}>
                        {entry.status === USER_STATUS.ACTIVE ? "Block" : "Unblock"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default AdminUsersPage;

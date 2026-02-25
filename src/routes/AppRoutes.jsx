import { Navigate, Route, Routes } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";
import { ROLES } from "../utils/constants";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import SignupPage from "../pages/SignupPage";
import DashboardPage from "../pages/DashboardPage";
import ProfilePage from "../pages/ProfilePage";
import EditProfilePage from "../pages/EditProfilePage";
import SearchProfessionalsPage from "../pages/SearchProfessionalsPage";
import ProfessionalProfilePage from "../pages/ProfessionalProfilePage";
import HireRequestPage from "../pages/HireRequestPage";
import MyRequestsPage from "../pages/MyRequestsPage";
import RaiseTicketPage from "../pages/RaiseTicketPage";
import ProfessionalRequestsPage from "../pages/ProfessionalRequestsPage";
import ProfessionalJobsPage from "../pages/ProfessionalJobsPage";
import ProfessionalEarningsPage from "../pages/ProfessionalEarningsPage";
import EditProfessionalProfilePage from "../pages/EditProfessionalProfilePage";
import ManageServicesPage from "../pages/ManageServicesPage";
import AdminPanelPage from "../pages/AdminPanelPage";
import AdminUsersPage from "../pages/AdminUsersPage";
import AdminProfessionalsPage from "../pages/AdminProfessionalsPage";
import AdminRequestsPage from "../pages/AdminRequestsPage";
import AdminTicketsPage from "../pages/AdminTicketsPage";
import SupportPanelPage from "../pages/SupportPanelPage";
import SupportTicketsPage from "../pages/SupportTicketsPage";

function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/edit" element={<EditProfilePage />} />

          <Route element={<RoleRoute allowedRoles={[ROLES.USER]} />}>
            <Route path="/user/search-professionals" element={<SearchProfessionalsPage />} />
            <Route path="/user/professionals/:professionalId" element={<ProfessionalProfilePage />} />
            <Route path="/user/hire/:professionalId" element={<HireRequestPage />} />
            <Route path="/user/my-requests" element={<MyRequestsPage />} />
            <Route path="/user/support-ticket" element={<RaiseTicketPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={[ROLES.PROFESSIONAL]} />}>
            <Route path="/professional/requests" element={<ProfessionalRequestsPage />} />
            <Route path="/professional/jobs" element={<ProfessionalJobsPage />} />
            <Route path="/professional/earnings" element={<ProfessionalEarningsPage />} />
            <Route path="/professional/profile/edit" element={<EditProfessionalProfilePage />} />
            <Route path="/professional/services" element={<ManageServicesPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={[ROLES.ADMIN]} />}>
            <Route path="/admin" element={<AdminPanelPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/professionals" element={<AdminProfessionalsPage />} />
            <Route path="/admin/requests" element={<AdminRequestsPage />} />
            <Route path="/admin/tickets" element={<AdminTicketsPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={[ROLES.SUPPORT]} />}>
            <Route path="/support" element={<SupportPanelPage />} />
            <Route path="/support/tickets" element={<SupportTicketsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;

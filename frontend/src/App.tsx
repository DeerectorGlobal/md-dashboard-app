import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Login } from "./pages/Login";
import { MDDashboard } from "./pages/MDDashboard";
import { OutletStaffHome } from "./pages/OutletStaffHome";
import { DistributionStaffHome } from "./pages/DistributionStaffHome";
import { AdminDashboard } from "./pages/AdminDashboard";
import { NotFound } from "./pages/NotFound";
import { roleHomePath } from "./roleHomePath";

function Root() {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-center">Loading...</div>;
  return <Navigate to={user ? roleHomePath(user.role) : "/login"} replace />;
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Root />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/md"
        element={
          <ProtectedRoute allowedRoles={["MD"]}>
            <MDDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/outlet"
        element={
          <ProtectedRoute allowedRoles={["OUTLET_STAFF"]}>
            <OutletStaffHome />
          </ProtectedRoute>
        }
      />
      <Route
        path="/distribution"
        element={
          <ProtectedRoute allowedRoles={["DISTRIBUTION_STAFF"]}>
            <DistributionStaffHome />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

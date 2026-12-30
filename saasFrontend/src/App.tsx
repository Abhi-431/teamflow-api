import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";
import Login from './pages/auth/Login'
import Register from "./pages/auth/Register";
import Dashboard from "./pages/dashboard/Dashboard";
import Teams from "./components/teams/Teams";

// placeholders for now; we replace them page by page
const Placeholder = ({ title }: { title: string }) => (
  <div className="p-8 text-xl">{title}</div>
);

export default function App() {
  return (
    <Routes>
      {/* public */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register/>} />

      {/* any logged-in user */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard/>} />
        <Route path="/dashboard/teams" element={<Teams/>} />

        {/* only Owner and Admin */}
        <Route element={<RoleRoute allowedRoles={["Owner", "Admin"]} />}>
          <Route path="/members" element={<Placeholder title="Members" />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Placeholder title="Page not found" />} />
    </Routes>
  );
}
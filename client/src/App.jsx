
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Services from "./pages/Services";
import Dashboard from "./pages/Dashboard";
import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Deployments from "./pages/Deployments";
import CreateDeployment from "./pages/CreateDeployment";
import DeploymentDetails from "./pages/DeploymentDetails";
import Approvals from "./pages/Approvals";

function PlaceholderPage({ title }) {
  return (
    <div>
      <h2 className="text-2xl font-semibold text-white">{title}</h2>
      <p className="mt-2 text-sm text-slate-400">
        This section is under development.
      </p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected application routes */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Dashboard />} />

          <Route path="/services" element={<Services />} />

          <Route path="/deployments" element={<Deployments />} />
          <Route path="/deployments/new" element={<CreateDeployment />} />
          <Route path="/deployments/:id" element={<DeploymentDetails />} />
          <Route path="/approvals" element={<Approvals />} />

          <Route
            path="/audit-logs"
            element={<PlaceholderPage title="Audit Logs" />}
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

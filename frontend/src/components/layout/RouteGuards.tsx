import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";


function LoadingScreen() {
  return (
    <main className="centered-page">
      <div className="surface loading-panel">
        <p className="eyebrow">Stock Pilot</p>
        <h1>Loading your workspace</h1>
      </div>
    </main>
  );
}


export function ProtectedRoute() {
  const { session, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <LoadingScreen />;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}


export function PublicOnlyRoute() {
  const { session, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <LoadingScreen />;
  }

  if (session) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

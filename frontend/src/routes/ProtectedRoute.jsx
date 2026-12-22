import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading, error } = useAuth();

  if (loading) {
    return (
      <main className="content-container section">
        <p>Loading your workspace...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="content-container section">
        <p className="error-text">{error}</p>

        <button
          className="btn btn-dark"
          onClick={() => window.location.reload()}
        >
          Try again
        </button>
      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
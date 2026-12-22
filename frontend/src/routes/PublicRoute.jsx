import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function PublicRoute({ children }) {

  const { isAuthenticated, loading, error } = useAuth();

  if (loading) {
    return (
      <main className="content-container section">
        <p>Loading...</p>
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

  if (isAuthenticated) {
    return <Navigate to="/app" replace />;
  }

  return children;
}

export default PublicRoute;
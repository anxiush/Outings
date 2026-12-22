import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

import "../styles/auth.css";

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
  event.preventDefault();

  if (loading) return;

  setError("");
  setLoading(true);

  try {
    await login({
      username: username.trim(),
      password: password,
    });

    navigate("/app", { replace: true });

  } catch (error) {

    if (error.response?.status === 401) {
      setError("Incorrect username or password.");
    } else if (error.response?.status === 400) {
      setError("Please enter valid login credentials.");
    } else if (!error.response) {
      setError("Unable to connect to the server. Please try again.");
    } else {
      setError("Something went wrong. Please try again.");
    }

  } finally {
    setLoading(false);
  }
}

  return (
    <main className="auth-page">

      {/* Left panel */}

      <section className="auth-main">

        <header className="auth-header">

          <Link to="/" className="wordmark">
            outings<span>.</span>
          </Link>

          <Link to="/" className="auth-back">
            <ArrowLeft size={15} />
            Back to home
          </Link>

        </header>

        <div className="auth-content">

          <p className="auth-eyebrow">
            Your world, your stories
          </p>

          <h1 className="auth-title">
            Welcome <em>back.</em>
          </h1>

          <p className="auth-description">
            There is always somewhere new to go.
            Sign in to continue exploring your world.
          </p>

          <form
            className="auth-form"
            onSubmit={handleSubmit}
          >
            {error && (
              <div className="auth-error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {/* Username */}

            <div className="auth-field">

              <label
                htmlFor="username"
                className="auth-label"
              >
                Username
              </label>

              <input
                id="username"
                type="text"
                className="auth-input"
                placeholder="Enter your username"
                value={username}
                onChange={(event) =>
                  setUsername(event.target.value)
                }
                autoComplete="username"
                required
              />

            </div>

            {/* Password */}

            <div className="auth-field">

              <label
                htmlFor="password"
                className="auth-label"
              >
                Password
              </label>

              <div className="auth-input-wrapper">

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="auth-input auth-password-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>

            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  Signing in...
                  <LoaderCircle
                    size={18}
                    className="auth-spinner"
                  />
                </>
              ) : (
                <>
                  Sign in
                  <ArrowUpRight size={18} />
                </>
              )}
            </button>

          </form>

          <p className="auth-switch">
            New to Outings?
            <Link to="/register">
              Create an account
            </Link>
          </p>

        </div>

        <footer className="auth-footer">
          © {new Date().getFullYear()} Outings.
          Made for the curious.
        </footer>

      </section>

      {/* Right photography panel */}

      <aside className="auth-visual">

        <img
          className="auth-visual-image"
          src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1400&q=85&fit=crop"
          alt="A scenic destination waiting to be explored"
        />

        <div className="auth-visual-overlay" />

        <div className="auth-visual-top">
          <span>THE OUTINGS EDIT</span>
          <span>002 — MEMORIES</span>
        </div>

        <div className="auth-visual-content">

          <p className="auth-visual-caption">
            The beauty of everyday exploration
          </p>

          <h2 className="auth-visual-title">
            The places we go.
            <br />
            The memories we keep.
          </h2>

          <p className="auth-visual-description">
            Every little adventure deserves a place
            in your story.
          </p>

        </div>

      </aside>

    </main>
  );
}

export default LoginPage;
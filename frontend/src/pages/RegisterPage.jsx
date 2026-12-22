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

import {
  validateRegistration,
  getPasswordStrength,
} from "../utils/validation";

import { registerUser } from "../api/auth";
import { useAuth } from "../hooks/useAuth";

import "../styles/auth.css";

function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  // Form state
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    username: "",
    email: "",
    password: "",
    confirm_password: "",
  });

  // Error and loading states
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [loading, setLoading] = useState(false);

  // Password visibility
  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  // Password strength
  const passwordStrength = getPasswordStrength(
    formData.password
  );

  // Handle input changes
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
      ...(name === "password"
        ? { confirm_password: "" }
        : {}),
    }));

    setGeneralError("");
  }

  // Handle registration
  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setGeneralError("");

    const validationErrors =
      validateRegistration(formData);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);

    // Prepare data for Django
    const userData = {
      first_name: formData.first_name.trim(),
      last_name: formData.last_name.trim(),
      username: formData.username.trim(),
      email: formData.email.trim(),
      password: formData.password,
    };

    let accountCreated = false;

    try {
      // Create account
      await registerUser(userData);

      accountCreated = true;

      // Automatically login
      await login({
        username: userData.username,
        password: userData.password,
      });

      // Redirect to workspace
      navigate("/app", { replace: true });

    } catch (error) {

      // Account created but automatic login failed
      if (accountCreated) {
        navigate("/login", { replace: true });
        return;
      }

      // Django validation errors
      if (error.response?.status === 400) {
        const responseData = error.response.data;
        const backendErrors = {};
        const generalMessages = [];

        Object.entries(responseData || {}).forEach(
          ([field, messages]) => {
            const message = Array.isArray(messages)
              ? messages.join(" ")
              : String(messages);

            if (Object.hasOwn(formData, field)) {
              backendErrors[field] = message;
            } else {
              generalMessages.push(message);
            }
          }
        );

        setErrors(backendErrors);

        if (generalMessages.length > 0) {
          setGeneralError(generalMessages.join(" "));
        } else if (Object.keys(backendErrors).length === 0) {
          setGeneralError(
            "Please check your registration details."
          );
        }

      } else if (!error.response) {
        setGeneralError(
          "Unable to connect to the server. " +
          "If your account was created, try signing in."
        );

      } else {
        setGeneralError(
          "Something went wrong. Please try again."
        );
      }

    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page register-page">

      <section className="auth-main">

        {/* Header */}
        <header className="auth-header">

          <Link to="/" className="wordmark">
            outings<span>.</span>
          </Link>

          <Link to="/" className="auth-back">
            <ArrowLeft size={15} />
            Back to home
          </Link>

        </header>

        {/* Registration content */}
        <div className="auth-content register-content">

          <p className="auth-eyebrow">
            Every journey begins somewhere
          </p>

          <h1 className="auth-title">
            Begin your <em>story.</em>
          </h1>

          <p className="auth-description">
            A little curiosity. A world of possibilities.
            Create your account and start collecting
            life's memorable moments.
          </p>

          <form
            className="auth-form register-form"
            onSubmit={handleSubmit}
            noValidate
          >

            {/* General error */}
            {generalError && (
              <div className="auth-error" role="alert">
                <AlertCircle size={18} />
                <span>{generalError}</span>
              </div>
            )}

            {/* First and last name */}
            <div className="auth-field-row">

              <div className="auth-field">

                <label
                  htmlFor="first_name"
                  className="auth-label"
                >
                  First name
                </label>

                <input
                  id="first_name"
                  name="first_name"
                  type="text"
                  className={`auth-input ${
                    errors.first_name
                      ? "auth-input-invalid"
                      : ""
                  }`}
                  placeholder="First name"
                  value={formData.first_name}
                  onChange={handleChange}
                  autoComplete="given-name"
                  aria-invalid={Boolean(errors.first_name)}
                  disabled={loading}
                  required
                />

                {errors.first_name && (
                  <p className="auth-field-error" role="alert">
                    {errors.first_name}
                  </p>
                )}

              </div>

              <div className="auth-field">

                <label
                  htmlFor="last_name"
                  className="auth-label"
                >
                  Last name
                </label>

                <input
                  id="last_name"
                  name="last_name"
                  type="text"
                  className={`auth-input ${
                    errors.last_name
                      ? "auth-input-invalid"
                      : ""
                  }`}
                  placeholder="Last name"
                  value={formData.last_name}
                  onChange={handleChange}
                  autoComplete="family-name"
                  aria-invalid={Boolean(errors.last_name)}
                  disabled={loading}
                  required
                />

                {errors.last_name && (
                  <p className="auth-field-error" role="alert">
                    {errors.last_name}
                  </p>
                )}

              </div>

            </div>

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
                name="username"
                type="text"
                className={`auth-input ${
                  errors.username
                    ? "auth-input-invalid"
                    : ""
                }`}
                placeholder="Choose a username"
                value={formData.username}
                onChange={handleChange}
                autoComplete="username"
                aria-invalid={Boolean(errors.username)}
                disabled={loading}
                required
              />

              {errors.username && (
                <p className="auth-field-error" role="alert">
                  {errors.username}
                </p>
              )}

            </div>

            {/* Email */}
            <div className="auth-field">

              <label
                htmlFor="email"
                className="auth-label"
              >
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                className={`auth-input ${
                  errors.email
                    ? "auth-input-invalid"
                    : ""
                }`}
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                disabled={loading}
                required
              />

              {errors.email && (
                <p className="auth-field-error" role="alert">
                  {errors.email}
                </p>
              )}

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
                  name="password"
                  type={showPassword ? "text" : "password"}
                  className={`auth-input auth-password-input ${
                    errors.password
                      ? "auth-input-invalid"
                      : ""
                  }`}
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.password)}
                  disabled={loading}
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
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>

              </div>

              {errors.password && (
                <p className="auth-field-error" role="alert">
                  {errors.password}
                </p>
              )}

              <p className="auth-field-hint">
                Use at least 8 characters.
              </p>

              {/* Password strength */}
              {formData.password && (
                <div className="password-strength">

                  <div className="password-strength-bars">

                    {[1, 2, 3, 4].map((level) => (
                      <span
                        key={level}
                        style={{
                          backgroundColor:
                            level <= passwordStrength.score
                              ? passwordStrength.color
                              : "#d6cfc3",
                        }}
                      />
                    ))}

                  </div>

                  <div className="password-strength-info">

                    <span>Password strength</span>

                    <span
                      style={{
                        color: passwordStrength.color,
                      }}
                    >
                      {passwordStrength.label}
                    </span>

                  </div>

                </div>
              )}

            </div>

            {/* Confirm password */}
            <div className="auth-field">

              <label
                htmlFor="confirm_password"
                className="auth-label"
              >
                Confirm password
              </label>

              <div className="auth-input-wrapper">

                <input
                  id="confirm_password"
                  name="confirm_password"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  className={`auth-input auth-password-input ${
                    errors.confirm_password
                      ? "auth-input-invalid"
                      : ""
                  }`}
                  placeholder="Repeat your password"
                  value={formData.confirm_password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  aria-invalid={
                    Boolean(errors.confirm_password)
                  }
                  disabled={loading}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(
                      (previous) => !previous
                    )
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirmed password"
                      : "Show confirmed password"
                  }
                >
                  {showConfirmPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>

              </div>

              {errors.confirm_password && (
                <p className="auth-field-error" role="alert">
                  {errors.confirm_password}
                </p>
              )}

            </div>

            {/* Submit button */}
            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >

              {loading ? (
                <>
                  Creating your account...
                  <LoaderCircle
                    size={18}
                    className="auth-spinner"
                  />
                </>
              ) : (
                <>
                  Create your account
                  <ArrowUpRight size={18} />
                </>
              )}

            </button>

          </form>

          {/* Login link */}
          <p className="auth-switch">
            Already a member?
            <Link to="/login">Sign in</Link>
          </p>

        </div>

        {/* Footer */}
        <footer className="auth-footer">
          © {new Date().getFullYear()} Outings.
          Made for the curious.
        </footer>

      </section>

      {/* Visual panel */}
      <aside className="auth-visual register-visual">

        <img
          className="auth-visual-image"
          src="https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1400&q=85&fit=crop"
          alt="Golden morning light over an open landscape"
        />

        <div className="auth-visual-overlay" />

        <div className="auth-visual-top">
          <span>THE OUTINGS EDIT</span>
          <span>003 — BEGINNINGS</span>
        </div>

        <div className="auth-visual-content">

          <p className="auth-visual-caption">
            The art of exploration
          </p>

          <h2 className="auth-visual-title">
            The world is yours
            <br />
            to discover.
          </h2>

          <p className="auth-visual-description">
            Collect moments, discover places and make
            the everyday extraordinary.
          </p>

        </div>

      </aside>

    </main>
  );
}

export default RegisterPage;
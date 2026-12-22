export function validateRegistration(formData) {
  const errors = {};

  // First name
  if (!formData.first_name.trim()) {
    errors.first_name = "First name is required.";
  }

  // Last name
  if (!formData.last_name.trim()) {
    errors.last_name = "Last name is required.";
  }

  // Username
  const username = formData.username.trim();

  if (!username) {
    errors.username = "Username is required.";
  } else if (username.length < 3 || username.length > 150) {
    errors.username = "Username must contain 3–150 characters.";
  } else if (!/^[a-zA-Z0-9@.+_-]+$/.test(username)) {
    errors.username = "Username contains invalid characters.";
  }

  // Email
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!formData.email.trim()) {
    errors.email = "Email address is required.";
  } else if (!emailPattern.test(formData.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  // Password
  if (!formData.password) {
    errors.password = "Password is required.";
  } else if (formData.password.length < 8) {
    errors.password = "Password must contain at least 8 characters.";
  }

  // Confirm password
  if (!formData.confirm_password) {
    errors.confirm_password = "Please confirm your password.";
  } else if (formData.password !== formData.confirm_password) {
    errors.confirm_password = "Passwords do not match.";
  }

  return errors;
}


export function getPasswordStrength(password) {
  let score = 0;

  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9\s]/.test(password)) score++;

  if (!password) {
    return { score: 0, label: "", color: "#d6cfc3" };
  }

  if (password.length < 8 || score <= 2) {
    return { score: 1, label: "Weak", color: "#dc2626" };
  }

  if (score === 3) {
    return { score: 2, label: "Fair", color: "#f59e0b" };
  }

  if (score === 4) {
    return { score: 3, label: "Good", color: "#84a34b" };
  }

  return { score: 4, label: "Strong", color: "#22c55e" };
}
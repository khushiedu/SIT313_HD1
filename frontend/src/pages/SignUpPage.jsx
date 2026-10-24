import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserAccount } from "../firebase.js";

function SignUpPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    // The input name connects each field to the matching form value.
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const nameParts = formData.fullName.trim().split(/\s+/);
    const email = formData.email.trim();
    const password = formData.password;
    const confirmPassword = formData.confirmPassword;

    // Validate account details before creating a user in Firebase.
    if (nameParts.length < 2) {
      setError("Please enter your first and last name.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Your password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    try {
      const firstName = nameParts.shift();
      const lastName = nameParts.join(" ");
      await createUserAccount({ firstName, lastName, email, password });
      // New accounts are sent to login after the confirmation message appears.
      setSuccess("Account created successfully. Redirecting to the login page...");
      setTimeout(() => navigate("/login"), 800);
    } catch (submitError) {
      setError(submitError.message || "Unable to create your account.");
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h2>Create a DEV@Deakin Account</h2>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Name*
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Full name"
              autoComplete="name"
              required
            />
          </label>

          <label>
            Email*
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email"
              autoComplete="email"
              required
            />
          </label>

          <label>
            Password*
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              autoComplete="new-password"
              minLength={6}
              required
            />
          </label>

          <label>
            Confirm password*
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm password"
              autoComplete="new-password"
              required
            />
          </label>

          {error && <p className="form-message error" role="alert">{error}</p>}
          {success && <p className="form-message success" role="status">{success}</p>}

          <button type="submit" className="primary-button">Create</button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </section>
  );
}

export default SignUpPage;
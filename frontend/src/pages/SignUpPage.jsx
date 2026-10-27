import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function SignUpPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // The form asks for a full name, not just a first name.
    if (formData.name.trim().split(/\s+/).length < 2) {
      setError("Please enter your first and last name.");
      return;
    }
    if (!emailPattern.test(formData.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (formData.password.length < 6) {
      setError("Your password must be at least 6 characters long.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    // The backend creates the account; users log in after signing up.
    const result = await register(formData);

    if (!result.ok) {
      setError(result.data.message);
      return;
    }

    setSuccess(result.data.message);
    setTimeout(() => navigate("/login"), 800);
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h2>Create a DEV@Deakin Account</h2>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <label>
            Name*
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Full name"
              autoComplete="name"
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
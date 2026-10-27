import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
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

    // Trim spaces from the email, but leave the password as entered.
    const email = formData.email.trim();
    const password = formData.password;

    if (!email || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    const result = await login(email, password);

    if (!result.ok) {
      setError(result.data.message);
      return;
    }

    // Give the success message a moment before leaving the page.
    setSuccess("Login successful. Redirecting to the home page...");
    setTimeout(() => navigate("/"), 700);
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="auth-header auth-header-row">
          <h1>Login</h1>
          <Link to="/signup" className="outline-button">Sign up</Link>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <label>
            Your email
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
            Your password
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              autoComplete="current-password"
            />
          </label>

          {error && <p className="form-message error" role="alert">{error}</p>}
          {success && <p className="form-message success" role="status">{success}</p>}

          <button type="submit" className="primary-button">Login</button>
        </form>
      </div>
    </section>
  );
}

export default LoginPage;
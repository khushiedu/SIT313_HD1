import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInUser } from "../firebase.js";

function LoginPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    // Matching input names to form state keeps both fields updated with one handler.
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const email = formData.email.trim();
    const password = formData.password;

    // Catch empty or malformed details before making the sign-in request.
    if (!email || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      const user = await signInUser(email, password);

      if (!user) {
        setError("Your email or password is incorrect. Please try again or sign up for a free account.");
        return;
      }

      // A short delay gives the success message time to appear before navigation.
      setSuccess("Login successful. Redirecting to the home page...");
      setTimeout(() => navigate("/"), 700);
    } catch (submitError) {
      setError(submitError.message || "There was a problem signing you in.");
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="auth-header auth-header-row">
          <h1>Login</h1>
          {/* Takes the user to the sign-up page */}
          <Link to="/signup" className="outline-button">Sign up</Link>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Your email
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
            Your password
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              autoComplete="current-password"
              required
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
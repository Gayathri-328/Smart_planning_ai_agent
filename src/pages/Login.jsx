import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBrain } from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter email and password!");
      return;
    }

    try {
      const response = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });

      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        alert("Login Successful ✅");
        navigate("/dashboard");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Invalid email or password ❌");
    }
  };

  return (
    <div className="login-page fade-in">
      {/* LEFT SIDE FORM */}
      <div className="login-left slide-left">
        <div className="login-box">

          {/* LOGO TITLE */}
          <div className="brand-title">
            <span className="brand-icon floating-brain"><FontAwesomeIcon icon={faBrain} /></span>
            <h2>SmartPlan AI</h2>
          </div>

          <h1>Welcome back</h1>
          <p className="subtitle">Sign in to continue your planning journey</p>

          <form onSubmit={handleLogin}>
            <label>Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <div className="password-header">
              <label>Password</label>
              <span className="forgot" onClick={() => alert("Forgot Password Feature Coming Soon!")}>
                Forgot password?
              </span>
            </div>

            <div className="password-box">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <span
                className="eye-btn"
                onClick={() => setShowPassword(!showPassword)}
              >

              </span>
            </div>

            <button type="submit" className="login-btn">
              Sign In
            </button>
          </form>

          <div className="divider">
            <span>OR CONTINUE WITH</span>
          </div>

          <div className="social-buttons">
            <button
              className="social-btn"
              onClick={() => window.location.href = 'http://localhost:5000/api/auth/google'}
            >
              <span className="social-icon">G</span> Google
            </button>


          </div>

          <p className="signup">
            Don’t have an account?{" "}
            <span onClick={() => navigate("/register")}>Create one</span>
          </p>
        </div>
      </div>

      {/* RIGHT SIDE PANEL */}
      <div className="login-right slide-right">
        <div className="right-content">
          <div className="right-icon-box floating-brain"><FontAwesomeIcon icon={faBrain} /></div>

          <h2>Plan Smarter with AI</h2>
          <p>
            Get personalized study plans, travel itineraries, career roadmaps,
            and more — all powered by intelligent AI.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;

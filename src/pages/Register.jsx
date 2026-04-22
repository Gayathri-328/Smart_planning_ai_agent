import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBrain } from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  // Password Conditions
  const hasMinLength = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasUppercase = /[A-Z]/.test(password);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!fullName || !email || !password) {
      alert("Please fill all fields!");
      return;
    }

    if (!hasMinLength || !hasNumber || !hasUppercase) {
      alert("Password must meet all conditions!");
      return;
    }

    try {
      const response = await axios.post("http://localhost:5000/api/auth/register", {
        fullName,
        email,
        password,
      });

      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        alert("Account Created Successfully ✅");
        navigate("/dashboard");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed ❌");
    }
  };

  return (
    <div className="register-page fade-in">
      {/* LEFT SIDE */}
      <div className="register-left slide-left">
        <div className="left-content">
          <div className="icon-box floating-brain"><FontAwesomeIcon icon={faBrain} /></div>

          <h1>Start Your Journey</h1>
          <p>
            Join thousands of users who are achieving more with AI-powered
            planning.
          </p>

          <ul>
            <li>✔ Create personalized study & skill plans</li>
            <li>✔ Plan perfect trips with AI assistance</li>
            <li>✔ Track progress with smart reminders</li>
            <li>✔ Get career guidance & roadmaps</li>
          </ul>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="register-right slide-right">
        <div className="form-box">
          {/* LOGO TITLE */}
          <div className="brand-title">
            <span className="brand-icon floating-brain"><FontAwesomeIcon icon={faBrain} /></span>
            <h2>SmartPlan AI</h2>
          </div>

          <h2>Create your account</h2>
          <p className="subtitle">Get started with your free account today</p>

          <form onSubmit={handleRegister}>
            <label>Full Name</label>
            <input
              type="text"
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />

            <label>Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <label>Password</label>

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

            {/* PASSWORD CONDITIONS */}
            <div className="password-conditions">
              <p className={hasMinLength ? "active-condition" : ""}>
                ● At least 8 characters
              </p>

              <p className={hasNumber ? "active-condition" : ""}>
                ● Contains a number
              </p>

              <p className={hasUppercase ? "active-condition" : ""}>
                ● Contains uppercase letter
              </p>
            </div>

            <button type="submit" className="register-btn">
              Create Account
            </button>
          </form>

          <div className="divider">
            <span>OR CONTINUE WITH</span>
          </div>

          <div className="social-buttons" style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button
              className="social-btn"
              style={{ flex: 1, padding: '0.8rem', borderRadius: '8px', border: '1px solid #ddd', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
              onClick={() => window.location.href = 'http://localhost:5000/api/auth/google'}
            >
              <span className="social-icon">G</span> Google
            </button>
          </div>

          <p className="terms">
            By creating an account, you agree to our{" "}
            <span>Terms of Service</span> and <span>Privacy Policy</span>
          </p>

          <p className="signin">
            Already have an account?{" "}
            <span onClick={() => navigate("/login")}>Sign in</span>
          </p>

          <button className="back-btn" onClick={() => navigate("/")}>
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

export default Register;

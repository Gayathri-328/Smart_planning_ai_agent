import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBrain, faArrowLeft, faSpinner, faCheckCircle } from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import "./CreatePlanner.css";

function CreatePlanner() {
  const navigate = useNavigate();
  const location = useLocation();
  const [view, setView] = useState("landing"); // landing, planner
  const [step, setStep] = useState(1); // 1: goal, 2: questions, 3: result
  const [goal, setGoal] = useState("");
  const [duration, setDuration] = useState("1 week");
  const [planType, setPlanType] = useState("");
  const [followUpQuestions, setFollowUpQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [generatedPlan, setGeneratedPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeCard, setActiveCard] = useState(null);

  /* SCROLL REVEAL & CHECK NAVIGATION STATE */
  useEffect(() => {
    // Check if we should start in planner view
    if (location.state?.startPlanner) {
      setView("planner");
      // Clear state so it doesn't stay on refresh
      window.history.replaceState({}, document.title);
    }

    if (!("IntersectionObserver" in window)) return;

    const reveals = document.querySelectorAll(".reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
          }
        });
      },
      { threshold: 0.2 }
    );

    reveals.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  /* Handle Goal Submission */
  const handleGoalSubmit = async (e) => {
    e.preventDefault();
    if (!goal.trim()) {
      setError("Please enter your goal");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        "http://localhost:5000/api/plans/generate",
        {
          goal,
          duration,
          step: 1,
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setPlanType(response.data.planType);
      setFollowUpQuestions(response.data.followUpQuestions || []);
      setAnswers({});
      setStep(2);
      setError("");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to analyze goal");
    } finally {
      setLoading(false);
    }
  };

  /* Handle Answer Submission */
  const handleAnswerChange = (index, value) => {
    const newAnswers = { ...answers };
    newAnswers[`q${index}`] = value;
    setAnswers(newAnswers);
  };

  /* Generate Final Plan */
  const handleGeneratePlan = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        "http://localhost:5000/api/plans/generate",
        {
          goal,
          duration,
          details: { planType },
          step: 2,
          answers,
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setGeneratedPlan(response.data.plan);
      setStep(3);
      setError("");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to generate plan");
    } finally {
      setLoading(false);
    }
  };

  /* Reset for new plan */
  const handleNewPlan = () => {
    setStep(1);
    setGoal("");
    setDuration("1 week");
    setPlanType("");
    setFollowUpQuestions([]);
    setAnswers({});
    setGeneratedPlan(null);
    setError("");
  };

  return (
    <div className="app">
      {view === "landing" ? (
        // LANDING VIEW
        <>
          {/* NAVBAR */}
          <nav className="navbar reveal">
            <div className="logo">
              <FontAwesomeIcon icon={faBrain} /> <span>SmartPlan AI</span>
            </div>

            <div className="nav-links">
              <a>Features</a>
              <a>How it Works</a>
              <a>Pricing</a>
            </div>

            <div className="nav-actions">
              <button className="link-btn" onClick={() => {
                const token = localStorage.getItem("token");
                if (token) {
                  navigate("/dashboard");
                } else {
                  navigate("/login");
                }
              }}>
                {localStorage.getItem("token") ? "Dashboard" : "Sign In"}
              </button>

              <button className="primary-btn" onClick={() => navigate("/register")}>
                Get Started
              </button>
            </div>
          </nav>

          {/* HERO */}
          <section className="hero reveal">
            <h5>✨ AI-Powered Smart Planning</h5>

            <h1>
              Plan Smarter, <span>Achieve More</span>
            </h1>

            <p>
              Your intelligent companion for academic success, skill mastery, career
              growth, and unforgettable journeys. Let AI create personalized plans
              tailored just for you.
            </p>

            <div className="hero-actions">
              <button className="primary-btn" onClick={() => navigate("/register")}>
                Get Started →
              </button>

              <button className="secondary-btn" onClick={() => navigate("/login")}>
                Sign In
              </button>
            </div>

            <div className="mini-features">
              <div>
                <h4>📅</h4><span>Tour Planning</span>
              </div>
              <div>
                <h4>🎯</h4><span>Academic Goals</span>
              </div>
              <div>
                <h4>🧠</h4><span>Skill Prep</span>
              </div>
              <div>
                <h4>💼</h4><span>Career Growth</span>
              </div>
            </div>
          </section>

          {/* FEATURES */}
          <section className="features reveal">
            <h2>
              Everything You Need to <span>Succeed</span>
            </h2>

            <p>
              Powerful AI-driven tools designed to help you plan, execute, and
              achieve your goals
            </p>

            <div className="planning-grid">
              {/* 1 */}
              <div
                className={`feature-card card-teal ${activeCard === 1 ? "active-card" : ""
                  }`}
                onClick={() => setActiveCard(1)}
              >
                <img src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=400&auto=format&fit=crop&q=60" alt="Tour Planning" className="card-img" />
                <div className="card-body">
                  <div className="icon-box icon-teal">📍</div>
                  <h3>Tour Planning</h3>
                  <p>
                    AI-powered travel itineraries with hotel suggestions, local
                    attractions, and budget optimization.
                  </p>
                </div>
              </div>

              {/* 2 */}
              <div
                className={`feature-card card-indigo ${activeCard === 2 ? "active-card" : ""
                  }`}
                onClick={() => setActiveCard(2)}
              >
                <img src="https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&auto=format&fit=crop&q=60" alt="Academic Planner" className="card-img" />
                <div className="card-body">
                  <div className="icon-box icon-indigo">🎓</div>
                  <h3>Academic Planner</h3>
                  <p>
                    Semester-wise study schedules, revision plans, and exam countdown
                    with smart reminders.
                  </p>
                </div>
              </div>

              {/* 3 */}
              <div
                className={`feature-card card-orange ${activeCard === 3 ? "active-card" : ""
                  }`}
                onClick={() => setActiveCard(3)}
              >
                <img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&auto=format&fit=crop&q=60" alt="Skill Preparation" className="card-img" />
                <div className="card-body">
                  <div className="icon-box icon-orange">{"</>"}</div>
                  <h3>Skill Preparation</h3>
                  <p>
                    Master any skill with day-wise learning paths, practice tasks, and
                    progress tracking.
                  </p>
                </div>
              </div>

              {/* 4 */}
              <div
                className={`feature-card card-pink ${activeCard === 4 ? "active-card" : ""
                  }`}
                onClick={() => setActiveCard(4)}
              >
                <img src="https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=400&auto=format&fit=crop&q=60" alt="Career Planning" className="card-img" />
                <div className="card-body">
                  <div className="icon-box icon-pink">🎁</div>
                  <h3>Career Planning</h3>
                  <p>
                    Resume building, interview prep, and company-specific preparation
                    roadmaps.
                  </p>
                </div>
              </div>

              {/* 5 */}
              <div
                className={`feature-card card-orange2 ${activeCard === 5 ? "active-card" : ""
                  }`}
                onClick={() => setActiveCard(5)}
              >
                <img src="https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=400&auto=format&fit=crop&q=60" alt="Smart Reminders" className="card-img" />
                <div className="card-body">
                  <div className="icon-box icon-orange2">🔔</div>
                  <h3>Smart Reminders</h3>
                  <p>
                    Never miss a task with intelligent notifications and deadline
                    alerts.
                  </p>
                </div>
              </div>

              {/* 6 */}
              <div
                className={`feature-card card-green ${activeCard === 6 ? "active-card" : ""
                  }`}
                onClick={() => setActiveCard(6)}
              >
                <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&auto=format&fit=crop&q=60" alt="Progress Tracking" className="card-img" />
                <div className="card-body">
                  <div className="icon-box icon-green">📊</div>
                  <h3>Progress Tracking</h3>
                  <p>
                    Visual dashboards showing your completion rates, streaks, and
                    achievements.
                  </p>
                </div>
              </div>

              {/* 7 */}
              <div
                className={`feature-card card-teal2 ${activeCard === 7 ? "active-card" : ""
                  }`}
                onClick={() => setActiveCard(7)}
              >
                <img src="https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&auto=format&fit=crop&q=60" alt="AI Assistant" className="card-img" />
                <div className="card-body">
                  <div className="icon-box icon-teal2">💬</div>
                  <h3>AI Assistant</h3>
                  <p>
                    Chat with AI to adjust plans, get recommendations, and answer your
                    doubts.
                  </p>
                </div>
              </div>

              {/* 8 */}
              <div
                className={`feature-card card-gray ${activeCard === 8 ? "active-card" : ""
                  }`}
                onClick={() => setActiveCard(8)}
              >
                <img src="https://images.unsplash.com/photo-1506784365847-bbad939e9335?w=400&auto=format&fit=crop&q=60" alt="Daily Scheduler" className="card-img" />
                <div className="card-body">
                  <div className="icon-box icon-gray"> 📅</div>
                  <h3>Daily Scheduler</h3>
                  <p>
                    Balance work, study, and breaks with an optimized daily routine
                    planner.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="cta reveal">
            <h2>Ready to Transform Your Planning?</h2>
            <p>Join thousands achieving more with AI-powered planning.</p>

            <button className="cta-btn" onClick={() => navigate("/register")}>
              Get Started →
            </button>

            <div className="cta-notes">
              <span>✔ No credit card required</span>
              <span>✔ Free forever plan</span>
              <span>✔ Cancel anytime</span>
            </div>
          </section>

          {/* ABOUT */}
          <section className="about reveal">
            <h2>About SmartPlan AI</h2>
            <p>
              SmartPlan AI transforms complex goals into structured, achievable daily
              plans using AI-driven intelligence.
            </p>
          </section>

          {/* FOOTER */}
          <footer className="footer reveal">
            <div className="footer-container">
              <div className="footer-brand">
                <div className="footer-logo">
                  <FontAwesomeIcon icon={faBrain} /> <span>SmartPlan AI</span>
                </div>
                <p>Your intelligent companion for smarter planning.</p>
              </div>

              <div className="footer-links">
                <h4>Product</h4>
                <a>Features</a>
                <a>Pricing</a>
                <a>Roadmap</a>
                <a>Changelog</a>
              </div>

              <div className="footer-links">
                <h4>Company</h4>
                <a>About</a>
                <a>Blog</a>
                <a>Contact</a>
                <a>Privacy</a>
              </div>
            </div>

            <div className="footer-bottom">
              <span>© 2024 SmartPlan AI. All rights reserved.</span>

              <div className="footer-policy">
                <a>Terms</a>
                <a>Privacy</a>
                <a>Cookies</a>
              </div>
            </div>
          </footer>
        </>
      ) : (
        // PLANNER VIEW
        <div className="planner-container">
          {/* Header */}
          <div className="planner-header">
            <button className="back-btn" onClick={() => navigate("/dashboard")}>
              <FontAwesomeIcon icon={faArrowLeft} /> Back
            </button>
            <h1>Create Your Own Plan</h1>
            <div style={{ width: "100px" }}></div>
          </div>

          <div className="planner-content">
            {/* Step 1: Goal Input */}
            {step === 1 && (
              <div className="planner-step">
                <h2>What's your goal?</h2>
                <p>Tell us what you want to achieve</p>

                <form onSubmit={handleGoalSubmit}>
                  <div className="form-group">
                    <label>Your Goal *</label>
                    <textarea
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      placeholder="e.g., Lose 5kg in 30 days, Prepare for IIT-JEE in 6 months, Learn Python in 4 weeks"
                      rows={4}
                      className="goal-input"
                    />
                  </div>

                  <div className="form-group">
                    <label>Duration *</label>
                    <select
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="duration-select"
                    >
                      <option value="3 days">3 days</option>
                      <option value="1 week">1 week</option>
                      <option value="2 weeks">2 weeks</option>
                      <option value="1 month">1 month</option>
                      <option value="2 months">2 months</option>
                      <option value="3 months">3 months</option>
                      <option value="6 months">6 months</option>
                      <option value="1 year">1 year</option>
                    </select>
                  </div>

                  {error && <div className="error-message">{error}</div>}

                  <button
                    type="submit"
                    disabled={loading}
                    className="submit-btn"
                  >
                    {loading ? (
                      <>
                        <FontAwesomeIcon icon={faSpinner} spin /> Analyzing...
                      </>
                    ) : (
                      "Analyze My Goal →"
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* Step 2: Follow-up Questions */}
            {step === 2 && (
              <div className="planner-step">
                <h2>Help us understand better</h2>
                <p className="plan-type-badge">{planType?.toUpperCase()} PLAN</p>
                <p>Answer these questions to create your personalized plan</p>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  handleGeneratePlan();
                }}>
                  {followUpQuestions.map((question, index) => (
                    <div key={index} className="form-group">
                      <label>{question}</label>
                      <textarea
                        value={answers[`q${index}`] || ""}
                        onChange={(e) => handleAnswerChange(index, e.target.value)}
                        placeholder="Your answer..."
                        rows={2}
                        className="answer-input"
                      />
                    </div>
                  ))}

                  {error && <div className="error-message">{error}</div>}

                  <div className="button-group">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="secondary-btn-plan"
                      disabled={loading}
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="submit-btn"
                    >
                      {loading ? (
                        <>
                          <FontAwesomeIcon icon={faSpinner} spin /> Generating...
                        </>
                      ) : (
                        "Generate My Plan →"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Step 3: Generated Plan */}
            {step === 3 && generatedPlan && (
              <div className="planner-step">
                <div className="success-header">
                  <FontAwesomeIcon icon={faCheckCircle} className="success-icon" />
                  <h2>Your Personalized Plan is Ready!</h2>
                </div>

                <div className="plan-output">
                  {/* Goal Summary */}
                  <section className="plan-section">
                    <h3>📌 Goal Summary</h3>
                    <p>{generatedPlan.goalSummary}</p>
                  </section>

                  {/* Plan Approach */}
                  <section className="plan-section">
                    <h3>🎯 Approach</h3>
                    <p>{generatedPlan.planApproach}</p>
                  </section>

                  {/* Key Milestones */}
                  {generatedPlan.keyMilestones && (
                    <section className="plan-section">
                      <h3>🏁 Key Milestones</h3>
                      <ul className="milestone-list">
                        {generatedPlan.keyMilestones.map((milestone, i) => (
                          <li key={i}>{milestone}</li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {/* Detailed Plan */}
                  {generatedPlan.plan && (
                    <section className="plan-section">
                      <h3>📅 Detailed Plan</h3>
                      {generatedPlan.plan.map((phase, idx) => (
                        <div key={idx} className="phase-block">
                          <div className="phase-header">
                            <strong>{phase.phase}</strong>
                            <span className="phase-focus">{phase.focus}</span>
                          </div>
                          <ul className="tasks-list">
                            {phase.tasks?.map((task, tidx) => (
                              <li key={tidx}>
                                <strong>{task.task}</strong>
                                <span className="task-duration">{task.duration}</span>
                                <p>{task.description}</p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </section>
                  )}

                  {/* Resources */}
                  {generatedPlan.resources && (
                    <section className="plan-section">
                      <h3>📚 Resources</h3>
                      <ul className="resources-list">
                        {generatedPlan.resources.map((resource, i) => (
                          <li key={i}>{resource}</li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {/* Success Metrics */}
                  {generatedPlan.successMetrics && (
                    <section className="plan-section">
                      <h3>📊 Success Metrics</h3>
                      <ul className="metrics-list">
                        {generatedPlan.successMetrics.map((metric, i) => (
                          <li key={i}>{metric}</li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {/* Tips */}
                  {generatedPlan.tips && (
                    <section className="plan-section">
                      <h3>💡 Pro Tips</h3>
                      <ul className="tips-list">
                        {generatedPlan.tips.map((tip, i) => (
                          <li key={i}>{tip}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                </div>

                <div className="button-group">
                  <button
                    type="button"
                    onClick={handleNewPlan}
                    className="secondary-btn-plan"
                  >
                    Create Another Plan
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/dashboard")}
                    className="submit-btn"
                  >
                    Go to Dashboard
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default CreatePlanner;

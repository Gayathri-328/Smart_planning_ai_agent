import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBrain, faArrowRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import { useReminders } from "../context/ReminderContext";
import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();

  const [customGoal, setCustomGoal] = React.useState("");
  const [allPlans, setAllPlans] = React.useState([]);
  const [recentPlans, setRecentPlans] = React.useState([]);
  const [activePlansCount, setActivePlansCount] = React.useState(0);
  const [tasksToday, setTasksToday] = React.useState(0);
  const [streakDays, setStreakDays] = React.useState(0);
  const { reminders } = useReminders();

  // Helper function to convert 24-hour to 12-hour AM/PM for display
  const convert24To12Hour = (time24) => {
    if (!time24) return '';
    const [hours, minutes] = time24.split(':');
    let hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour.toString().padStart(2, '0')}:${minutes} ${ampm}`;
  };

  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    let token = urlParams.get('token');

    if (token) {
      localStorage.setItem('token', token);
      // Remove token from URL
      window.history.replaceState({}, document.title, window.location.pathname);

      // Fetch user data
      fetchUserData(token);
    } else {
      token = localStorage.getItem('token');
    }

    if (!token) {
      navigate("/login");
      return;
    }

    if (token) {
      fetchPlans(token);
    }
  }, []);

  const calculateStats = (plans) => {
    if (!Array.isArray(plans) || plans.length === 0) {
      setActivePlansCount(0);
      setTasksToday(0);
      setStreakDays(0);
      return;
    }

    // Active Plans: count all plans
    setActivePlansCount(plans.length);

    // Tasks Today: count tasks with today's date
    const today = new Date().toISOString().split('T')[0];
    let tasksCount = 0;
    plans.forEach(plan => {
      if (plan.tasks && Array.isArray(plan.tasks)) {
        tasksCount += plan.tasks.filter(task => {
          const taskDate = task.date ? new Date(task.date).toISOString().split('T')[0] : null;
          return taskDate === today;
        }).length;
      }
    });
    setTasksToday(tasksCount);

    // Streak: calculate days since first plan creation
    const createdDates = plans
      .filter(p => p.createdAt)
      .map(p => new Date(p.createdAt).getTime())
      .sort((a, b) => a - b);

    if (createdDates.length > 0) {
      const firstPlanDate = new Date(createdDates[0]);
      const today_obj = new Date();
      const diffTime = today_obj - firstPlanDate;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setStreakDays(Math.max(1, diffDays));
    }
  };

  const fetchPlans = async (token) => {
    try {
      const response = await fetch('http://localhost:5000/api/plans', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.status === 401) {
        console.log("🔄 Token expired, attempting refresh...");
        const newToken = await refreshTokenUtil(token);
        if (newToken) {
          // Retry with new token
          return fetchPlans(newToken);
        } else {
          throw new Error("Session expired. Please login again.");
        }
      }

      const data = await response.json();
      if (Array.isArray(data)) {
        setAllPlans(data);
        setRecentPlans(data.slice(0, 3));
        calculateStats(data);
      }
    } catch (err) {
      console.error('Error fetching plans:', err);
    }
  };

  const refreshTokenUtil = async (currentToken) => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/refresh-token', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${currentToken}` }
      });

      if (response.ok) {
        const data = await response.json();
        const newToken = data.token;
        localStorage.setItem('token', newToken);
        console.log("✅ Token refreshed successfully");
        return newToken;
      }
    } catch (err) {
      console.error("Token refresh failed:", err);
      localStorage.removeItem('token');
    }
    return null;
  };

  const fetchUserData = async (token) => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        console.log("🔄 Token expired, attempting refresh...");
        const newToken = await refreshTokenUtil(token);
        if (newToken) {
          return fetchUserData(newToken);
        }
      }

      const data = await response.json();
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
        // Refresh to show user name
        window.location.reload();
      }
    } catch (err) {
      console.error('Error fetching user data:', err);
    }
  };

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    alert("Logged out successfully ✅");
    navigate("/");
  }

  return (
    <div className="dashboard-root">
      <div className="dashboard-bg-overlay"></div>
      {/* NAVBAR */}
      <header className="nav">
        <Link to="/dashboard" className="brand">
          <div className="brand-icon">
            <FontAwesomeIcon icon={faBrain} color="white" />
          </div>

          <span className="brand-text">SmartPlan AI</span>
        </Link>

        <div className="nav-actions">
          {/* REMINDERS */}
          <button
            className="icon-btn notification"
            onClick={() => navigate("/reminders")}
          >
            <title>Reminder</title>
            🔔

            <span className="dot"></span>
          </button>

          {/* LOGOUT */}
          <button 
            className="logout-btn" 
            onClick={handleLogout}
          >
            <FontAwesomeIcon icon={faArrowRightFromBracket} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <div className="container">
        {/* WELCOME SECTION */}
        <section className="welcome">
          <h1>
            Welcome back, {JSON.parse(localStorage.getItem("user"))?.fullName || "User"}! <span> <b>👋</b></span>
          </h1>
          <p>What would you like to plan today?</p>
        </section>

        {/* STATS SECTION */}
        <section className="stats">
          <div className="stat-card">
            <div className="stat-icon green">🎯</div>
            <div>
              <div className="stat-value">{activePlansCount}</div>
              <div className="stat-label">{activePlansCount === 1 ? 'Active Plan' : 'Active Plans'}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">📅</div>
            <div>
              <div className="stat-value">{tasksToday}</div>
              <div className="stat-label">{tasksToday === 1 ? 'Task Today' : 'Tasks Today'}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon gray">📈</div>
            <div>
              <div className="stat-value">{streakDays > 0 ? streakDays : '-'}</div>
              <div className="stat-label">{streakDays === 1 ? 'Day' : 'Days'}</div>
            </div>
          </div>
        </section>

        {/* START PLANNING */}
        <h2 className="planning-title">Start Planning</h2>

        <section className="planning-grid">
          {/* ROW 1: TOUR & ACADEMIC */}
          {/* TOUR */}
          <div
            className="plan-card tour"
            onClick={() => navigate("/plan/tour")}
          >
            <div className="plan-left">
              <div className="plan-icon tour-icon">📍</div>
              <div className="plan-text">
                <h3><b>Tour Planning</b></h3>
                <p>Plan your next adventure with AI-powered itineraries</p>
              </div>
            </div>
            <span className="arrow">›</span>
          </div>

          {/* ACADEMIC */}
          <div
            className="plan-card academic"
            onClick={() => navigate("/plan/academic")}
          >
            <div className="plan-left">
              <div className="plan-icon academic-icon">🎓</div>
              <div className="plan-text">
                <h3><b>Academic Planner</b></h3>
                <p>Create semester schedules and exam preparation plans</p>
              </div>
            </div>
            <span className="arrow">›</span>
          </div>

          {/* ROW 2: SKILL & CAREER */}
          {/* SKILL */}
          <div
            className="plan-card skill"
            onClick={() => navigate("/plan/skill")}
          >
            <div className="plan-left">
              <div className="plan-icon skill-icon">⚡</div>
              <div className="plan-text">
                <h3><b>Skill Preparation</b></h3>
                <p>Master any skill with day-wise learning paths</p>
              </div>
            </div>
            <span className="arrow">›</span>
          </div>

          {/* CAREER */}
          <div
            className="plan-card career"
            onClick={() => navigate("/plan/career")}
          >
            <div className="plan-left">
              <div className="plan-icon career-icon">💼</div>
              <div className="plan-text">
                <h3><b>Career Planning</b></h3>
                <p>Interview prep, resume building, and career roadmaps</p>
              </div>
            </div>
            <span className="arrow">›</span>
          </div>
        </section>

        {/* CUSTOM PLAN - CENTERED */}
        <section className="custom-plan-section">
          <div
            className="plan-card custom"
            onClick={() => navigate("/create-plan")}
          >
            <div className="plan-left">
              <div className="plan-icon custom-icon">✨</div>
              <div className="plan-text">
                <h3><b>Create Your Own Plan</b></h3>
                <p>Generate a personalized plan based on your unique goals</p>
              </div>
            </div>
            <span className="arrow">›</span>
          </div>
        </section>

        {/* RECENT DATA SECTION */}
        <div className="recent-data-grid">
          {/* RECENT PLANS */}
          <section className="recent-section">
            <div className="active-header">
              <h2>Recent Plans</h2>
               <Link to="/plans" className="view-all">
                View All <span>›</span>
              </Link>
            </div>
            {recentPlans.length > 0 ? (
              <div className="recent-list">
                {recentPlans.map(plan => (
                  <div key={plan._id} className="recent-card">
                    <div className="rc-icon">📝</div>
                    <div className="rc-content">
                      <h4>{plan.title || "Untitled Plan"}</h4>
                      <p>{plan.type || "General"} Plan</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state-mini">
                <p>No recent plans. <span>Create one above!</span></p>
              </div>
            )}
          </section>

          {/* UPCOMING REMINDERS */}
          <section className="recent-section">
            <div className="active-header">
              <h2>Upcoming Reminders</h2>
              <Link to="/reminders" className="view-all">
                View All <span>›</span>
              </Link>
            </div>
            {reminders.filter(r => r.isActive).length > 0 ? (
              <div className="recent-list">
                {reminders.filter(r => r.isActive).slice(0, 3).map(reminder => (
                  <div key={reminder.id} className="recent-card">
                    <div className="rc-icon" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>🔔</div>
                    <div className="rc-content">
                      <h4>{reminder.title}</h4>
                      <p>{reminder.date} at {convert24To12Hour(reminder.time)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state-mini">
                <p>No active reminders. <span>Stay on track!</span></p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

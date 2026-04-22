import { useState } from "react";
import { motion } from "framer-motion";
import {
  Brain,
  ArrowLeft,
  Code,
  Clock,
  Sparkles,
  Calendar,
  CheckCircle2,
  Target,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./Smartplan.css";

const popularSkills = [
  "Java",
  "Python",
  "React",
  "JavaScript",
  "DevOps",
  "Docker",
  "Kubernetes",
  "Next.js",
  "Machine Learning",
  "Data Science",
  "SQL",
  "AWS",
  "TypeScript",
  "Node.js",
  "Go",
  "Flutter",
  "Git",
];

const skillConcepts = {
  "JavaScript": ["Data Types", "Variables (var, let, const)", "Functions", "Arrays & Objects", "ES6+ Features", "Async/Await", "DOM Manipulation"],
  "React": ["JSX", "Components", "Props", "State & Hooks", "Lifecycle Methods", "React Router", "Context API"],
  "Java": ["OOPs", "Classes & Objects", "Inheritance", "Polymorphism", "Exception Handling", "Collections", "Streams API"],
  "Python": ["Data Structures", "Functions", "File Handling", "Exception Handling", "Decorators", "Generators", "OOPs"],
  "DevOps": ["CI/CD Pipelines", "IaC", "Docker", "Kubernetes", "Monitoring", "Cloud (AWS)", "Ansible"],
  "Docker": ["Containers", "Dockerfile", "Volumes", "Networking", "Compose", "Multi-stage Builds", "Registry"],
  "Kubernetes": ["Pods & Services", "Deployments", "ConfigMaps", "Ingress", "Scheduling", "Helm", "Clusters"],
  "Next.js": ["SSR & SSG", "API Routes", "Pages & Layouts", "Next Image", "Middleware", "Data Fetching", "SEO"],
  "Machine Learning": ["Supervised Learning", "Unsupervised Learning", "Neural Networks", "Pandas & Numpy", "Scikit-Learn", "Deep Learning", "CNNs"],
  "Data Science": ["Statistics", "Data Cleaning", "Visualization", "EDA", "Feature Engineering", "SQL", "Big Data Basics"],
  "SQL": ["Queries", "Joins", "Aggregations", "Subqueries", "Indexes", "Normalization", "Stored Procedures"],
  "AWS": ["EC2 & S3", "IAM", "Lambda", "VPC", "RDS", "Route 53", "CloudWatch"],
  "TypeScript": ["Types & Interfaces", "Generics", "Enums", "Classes", "Modules", "Compiling", "Strict Mode"],
  "Node.js": ["CommonJS & ESM", "File System", "Events", "Express", "Middleware", "Streams", "MongoDB"],
  "Go": ["Goroutines", "Channels", "Interfaces", "Structs", "Packages", "Error Handling", "Pointers"],
  "Flutter": ["Widgets", "Layouts", "Navigation", "State Management", "API Call", "Animations", "Firebase"],
  "Git": ["Branching", "Commits", "Pull Requests", "Stashing", "Rebasing", "Conflicts", "Remotes"],
};

const durationOptions = [
  { days: 7, label: "1 Week" },
  { days: 14, label: "2 Weeks" },
  { days: 21, label: "3 Weeks" },
  { days: 30, label: "1 Month" },
];

function SkillPlan() {
  const [skill, setSkill] = useState("");
  const [duration, setDuration] = useState(null);
  const [level, setLevel] = useState(null);
  const [generatedPlan, setGeneratedPlan] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generatePlan = () => {
    if (!skill || !duration || !level) return;

    setIsGenerating(true);

    setTimeout(() => {
      const concepts = skillConcepts[skill] || [
        "Core Fundamentals", 
        "Advanced Usage", 
        "Practical Implementation", 
        "Real-world Project"
      ];
      
      // Determine how many days to show in the list (max 30)
      const daysCount = parseInt(duration) || 7;
      
      const plan = Array.from({ length: daysCount }, (_, i) => {
        // Concept index cycles through available concepts
        const conceptIdx = i % concepts.length;
        const currentConcept = concepts[conceptIdx];
        
        return {
          day: i + 1,
          title: i === daysCount - 1 ? `Final Capstone: ${skill} Project` : `${currentConcept} Mastery`,
          topics: [
            `${skill} - ${currentConcept} deep dive`,
            `Day ${i + 1}: Practical exercises on ${currentConcept}`,
            level === "Advanced" ? "Advanced edge cases and optimization" : "Step-by-step concepts walkthrough",
          ],
          tasks: [
            i === daysCount - 1 
              ? `Build a comprehensive ${skill} application`
              : `Implement a feature using ${currentConcept}`,
            `Complete ${i + 3} coding challenges related to ${currentConcept}`,
            "Review documentation and take structured notes",
          ],
        };
      });

      setGeneratedPlan(plan);
      setIsGenerating(false);
    }, 1500);
  };

  return (
    <div className="skill-root">
      <div className="skill-bg-overlay"></div>
      {/* HEADER */}
      <header className="skill-header">
        <div className="skill-brand">
          <Link to="/dashboard" className="skill-brand-link">
            <div className="skill-logo">
              <Brain size={18} color="white" />
            </div>
            <h2>SmartPlan AI</h2>
          </Link>
        </div>
      </header>

      {/* MAIN */}
      <main className="skill-main">
        {/* BACK */}
        <Link to="/dashboard" className="skill-back">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        {!generatedPlan ? (
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* TITLE */}
            <div className="skill-title-box">
              <div className="skill-icon-box">
                <Code size={28} className="skill-icon" />
              </div>

              <div>
                <h1>Skill Preparation</h1>
                <p>Master any skill with a personalized day-wise learning plan</p>
              </div>
            </div>

            {/* FORM */}
            <div className="skill-form">
              {/* Skill Input */}
              <div className="form-group">
                <label>What skill do you want to learn?</label>
                <input
                  type="text"
                  placeholder="e.g., Java, Python, React, Machine Learning..."
                  value={skill}
                  onChange={(e) => setSkill(e.target.value)}
                />

                <div className="skill-popular">
                  <span>Popular:</span>
                  {popularSkills.map((s) => (
                    <button
                      key={s}
                      className={`skill-chip ${skill === s ? "active" : ""}`}
                      onClick={() => setSkill(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration */}
              <div className="form-group">
                <label>How much time do you have?</label>
                <div className="skill-grid">
                  {durationOptions.map((option) => (
                    <button
                      key={option.days}
                      className={`skill-card ${
                        duration === option.days ? "selected" : ""
                      }`}
                      onClick={() => setDuration(option.days)}
                    >
                      <Clock
                        size={20}
                        className={`skill-card-icon ${
                          duration === option.days ? "active" : ""
                        }`}
                      />
                      <h4>{option.label}</h4>
                      <p>{option.days} days</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Level */}
              <div className="form-group">
                <label>What's your current level?</label>
                <div className="skill-grid-3">
                  {["Beginner", "Intermediate", "Advanced"].map((lvl) => (
                    <button
                      key={lvl}
                      className={`skill-card ${
                        level === lvl ? "selected" : ""
                      }`}
                      onClick={() => setLevel(lvl)}
                    >
                      <Target
                        size={20}
                        className={`skill-card-icon ${
                          level === lvl ? "active" : ""
                        }`}
                      />
                      <h4>{lvl}</h4>
                    </button>
                  ))}
                </div>
              </div>

              {/* Generate Button */}
              <button
                className="skill-generate-btn"
                onClick={generatePlan}
                disabled={!skill || !duration || !level || isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Sparkles size={20} className="spin" />
                    Generating Your Plan...
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    Generate AI Study Plan
                  </>
                )}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* PLAN HEADER */}
            <div className="skill-plan-header">
              <div className="skill-title-box">
                <div className="skill-icon-box">
                  <Code size={28} className="skill-icon" />
                </div>

                <div>
                  <h1>
                    {skill} in {duration} Days
                  </h1>
                  <p>{level} Level • AI-Generated Plan</p>
                </div>
              </div>

              <button
                className="skill-outline-btn"
                onClick={() => setGeneratedPlan(null)}
              >
                Create New Plan
              </button>
            </div>

            {/* PLAN LIST */}
            <div className="skill-plan-list">
              {generatedPlan.map((day, index) => (
                <motion.div
                  key={day.day}
                  initial={{ opacity: 0, x: -25 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="skill-day-card"
                >
                  <div className="day-left">
                    <div className="day-icon-box">
                      <Calendar size={18} className="skill-icon" />
                    </div>
                  </div>

                  <div className="day-right">
                    <div className="day-head">
                      <span className="day-badge">Day {day.day}</span>
                      <h3>{day.title}</h3>
                    </div>

                    <div className="day-content-grid">
                      <div>
                        <p className="section-title">Topics to Cover</p>
                        <ul>
                          {day.topics.map((topic, i) => (
                            <li key={i}>
                              <CheckCircle2 size={16} className="topic-icon" />
                              {topic}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="section-title">Tasks</p>
                        <ul>
                          {day.tasks.map((task, i) => (
                            <li key={i}>
                              <span className="task-box"></span>
                              {task}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* ACTION BUTTONS */}
            <div className="skill-actions">
              <button className="skill-primary-btn">Start Learning</button>
              <button className="skill-outline-btn">Set Reminders</button>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}

export default SkillPlan;

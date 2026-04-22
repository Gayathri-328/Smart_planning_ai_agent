import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Brain,
    ArrowLeft,
    Briefcase,
    FileText,
    Building2,
    Target,
    Calendar,
    CheckCircle2,
    Clock,
    BookOpen,
    Users,
    Code,
    MessageSquare,
    Award,
    TrendingUp,
    Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./CareerPlanning.css";

const companies = [
    {
        id: "tcs",
        name: "TCS",
        logo: "🏢",
        difficulty: "Medium",
        avgPackage: "₹3.5-7 LPA",
        rounds: ["Aptitude", "Technical", "HR"],
    },
    {
        id: "infosys",
        name: "Infosys",
        logo: "🌐",
        difficulty: "Medium",
        avgPackage: "₹3.6-8 LPA",
        rounds: ["Online Test", "Technical", "HR"],
    },
    {
        id: "wipro",
        name: "Wipro",
        logo: "🔷",
        difficulty: "Medium",
        avgPackage: "₹3.5-6 LPA",
        rounds: ["Aptitude", "Essay", "Technical", "HR"],
    },
    {
        id: "cognizant",
        name: "Cognizant",
        logo: "💼",
        difficulty: "Medium",
        avgPackage: "₹4-8 LPA",
        rounds: ["Aptitude", "Coding", "Technical", "HR"],
    },
    {
        id: "accenture",
        name: "Accenture",
        logo: "⚡",
        difficulty: "Medium-High",
        avgPackage: "₹4.5-12 LPA",
        rounds: ["Cognitive Assessment", "Technical", "HR"],
    },
    {
        id: "google",
        name: "Google",
        logo: "🔍",
        difficulty: "Very High",
        avgPackage: "₹25-50 LPA",
        rounds: ["Phone Screen", "Coding x4", "System Design", "Behavioral"],
    },
    {
        id: "microsoft",
        name: "Microsoft",
        logo: "🪟",
        difficulty: "Very High",
        avgPackage: "₹20-45 LPA",
        rounds: ["Online Assessment", "Coding x3", "System Design", "HR"],
    },
    {
        id: "amazon",
        name: "Amazon",
        logo: "📦",
        difficulty: "High",
        avgPackage: "₹18-40 LPA",
        rounds: ["Online Assessment", "Coding x3", "LP Round", "Bar Raiser"],
    },
];

const careerGoals = [
    {
        id: "fresher",
        label: "Fresher Placement",
        icon: Award,
        description: "First job preparation",
    },
    {
        id: "placement",
        label: "Campus Placement",
        icon: Building2,
        description: "College placements",
    },
    {
        id: "switch",
        label: "Job Switch",
        icon: Sparkles,
        description: "Move to new company",
    },
    {
        id: "promotion",
        label: "Promotion Prep",
        icon: Target,
        description: "Internal growth",
    },
];

const CareerPlan = () => {
    const [step, setStep] = useState(1);
    const [careerGoal, setCareerGoal] = useState("fresher");
    const [duration, setDuration] = useState("30");
    const [selectedCompanies, setSelectedCompanies] = useState([]);
    const [targetRole, setTargetRole] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedPlan, setGeneratedPlan] = useState(null);
    const [activeTab, setActiveTab] = useState("roadmap");

    const toggleCompany = (companyId) => {
        setSelectedCompanies((prev) =>
            prev.includes(companyId)
                ? prev.filter((c) => c !== companyId)
                : [...prev, companyId]
        );
    };

    const generatePlan = async () => {
        setIsGenerating(true);

        // Simulate AI generation
        await new Promise((resolve) => setTimeout(resolve, 2500));

        const totalDays = parseInt(duration);
        const roadmap = [];

        for (let day = 1; day <= Math.min(totalDays, 14); day++) {
            const tasks = [];

            if (day % 3 === 1) {
                tasks.push({
                    type: "technical",
                    task:
                        day <= 7
                            ? `Data Structures: ${[
                                "Arrays",
                                "Strings",
                                "Linked Lists",
                                "Stacks",
                                "Queues",
                                "Trees",
                                "Graphs",
                            ][day - 1] || "Advanced Topics"
                            }`
                            : `Algorithms: ${[
                                "Sorting",
                                "Searching",
                                "Dynamic Programming",
                                "Recursion",
                                "Backtracking",
                                "Greedy",
                                "Graph Algorithms",
                            ][day - 8] || "System Design"
                            }`,
                    duration: "2-3 hours",
                });
                tasks.push({
                    type: "aptitude",
                    task: `Practice ${[
                            "Quantitative",
                            "Logical Reasoning",
                            "Verbal Ability",
                            "Data Interpretation",
                        ][day % 4]
                        } - 20 questions`,
                    duration: "1 hour",
                });
            } else if (day % 3 === 2) {
                tasks.push({
                    type: "technical",
                    task: `Coding Practice: Solve ${3 + Math.floor(day / 3)} problems on ${["LeetCode", "HackerRank", "CodeChef"][day % 3]
                        }`,
                    duration: "2-3 hours",
                });
                tasks.push({
                    type: "hr",
                    task: `Prepare answers for: ${[
                            "Tell me about yourself",
                            "Why this company?",
                            "Strengths & Weaknesses",
                            "Where do you see yourself in 5 years?",
                            "Describe a challenging situation",
                            "Why should we hire you?",
                            "Team collaboration experience",
                        ][day % 7]
                        }`,
                    duration: "30 mins",
                });
            } else {
                tasks.push({
                    type: "resume",
                    task:
                        day <= 5
                            ? `Resume: ${[
                                "Create base template",
                                "Add projects section",
                                "Quantify achievements",
                                "Add skills section",
                                "Get peer review",
                            ][day - 1] || "Final polish"
                            }`
                            : "Mock interview practice with peer",
                    duration: "1-2 hours",
                });
                tasks.push({
                    type: "technical",
                    task: `Review ${selectedCompanies.length > 0
                            ? companies.find(
                                (c) => c.id === selectedCompanies[day % selectedCompanies.length]
                            )?.name
                            : "company"
                        } previous year questions`,
                    duration: "1 hour",
                });
            }

            roadmap.push({
                day,
                title: `Day ${day}: ${day <= 7 ? "Foundation Building" : "Advanced Preparation"
                    }`,
                tasks,
                tip: [
                    "Stay consistent - small daily progress beats irregular cramming",
                    "Practice coding on paper too - some companies still use whiteboard interviews",
                    "Record yourself answering HR questions to improve communication",
                    "Focus on understanding concepts, not just memorizing solutions",
                    "Take breaks - the Pomodoro technique works great for interview prep",
                    "Join coding communities for motivation and peer learning",
                    "Sleep well before interviews - mental freshness matters",
                ][day % 7],
            });
        }

        const resumeGuide = [
            {
                title: "Contact Information",
                tips: [
                    "Use a professional email address",
                    "Add LinkedIn profile link",
                    "Include GitHub/Portfolio for tech roles",
                ],
                examples: [
                    "john.doe@email.com",
                    "linkedin.com/in/johndoe",
                    "github.com/johndoe",
                ],
            },
            {
                title: "Professional Summary",
                tips: [
                    "Keep it 2-3 sentences",
                    "Highlight key skills and experience",
                    "Tailor to the job you're applying for",
                ],
                examples: [
                    "Aspiring software engineer with strong foundation in Java and Python...",
                    "Results-driven developer with 2+ years of experience in full-stack development...",
                ],
            },
            {
                title: "Projects",
                tips: [
                    "Use action verbs: Built, Developed, Implemented",
                    "Quantify impact: Improved performance by 40%",
                    "Include tech stack used",
                ],
                examples: [
                    "Developed an e-commerce platform using React and Node.js, handling 1000+ daily users",
                    "Built a machine learning model achieving 95% accuracy in sentiment analysis",
                ],
            },
            {
                title: "Skills",
                tips: [
                    "Group by category (Languages, Frameworks, Tools)",
                    "List only skills you can discuss confidently",
                    "Match skills with job requirements",
                ],
                examples: [
                    "Languages: Java, Python, JavaScript",
                    "Frameworks: React, Spring Boot, Django",
                ],
            },
        ];

        const companyInsights = selectedCompanies.map((companyId) => {
            const company = companies.find((c) => c.id === companyId);
            return {
                company: company?.name || "",
                focus: [
                    "Data Structures & Algorithms",
                    "Object-Oriented Programming",
                    "Database concepts (SQL)",
                    "Operating System basics",
                    companyId === "amazon" ? "Leadership Principles" : "Communication skills",
                ],
                commonQuestions: [
                    "Reverse a linked list",
                    "Find duplicates in an array",
                    "Implement LRU Cache",
                    "Design a parking lot system",
                    companyId === "amazon"
                        ? "Tell me about a time you disagreed with your manager"
                        : "Why do you want to join us?",
                ],
            };
        });

        setGeneratedPlan({
            roadmap,
            resumeGuide,
            interviewTips: [
                "Research the company thoroughly before the interview",
                "Prepare 2-3 questions to ask the interviewer",
                "Use the STAR method for behavioral questions",
                "Think out loud during coding rounds",
                "It's okay to ask clarifying questions",
                "Practice mock interviews with friends or online platforms",
                "Dress professionally, even for video interviews",
                "Follow up with a thank-you email within 24 hours",
            ],
            companyInsights,
        });

        setIsGenerating(false);
        setStep(4);
    };

    const getTaskIcon = (type) => {
        switch (type) {
            case "technical":
                return Code;
            case "hr":
                return MessageSquare;
            case "aptitude":
                return BookOpen;
            case "resume":
                return FileText;
            default:
                return CheckCircle2;
        }
    };

    return (
        <div className="career-root">
            <div className="career-bg-overlay"></div>
            {/* HEADER */}
            <header className="career-header">
                <div className="career-container">
                    <div className="career-brand">
                        <Link to="/dashboard">
                            <button className="career-back-btn">
                                <ArrowLeft size={20} />
                            </button>
                        </Link>
                        <div className="career-logo-box">
                            <Briefcase size={20} />
                        </div>
                        <span className="career-brand-text">Career Planning</span>
                    </div>
                </div>
            </header>

            <main className="career-main">
                {/* Progress Steps */}
                {step < 4 && (
                    <div className="career-steps">
                        <div className="steps-container-new">
                            {[
                                { id: 1, label: "Goal" },
                                { id: 2, label: "Companies" },
                                { id: 3, label: "Duration" }
                            ].map((s, idx) => (
                                <div key={s.id} className="step-node">
                                    <div className="step-circle-wrapper">
                                        <div
                                            className={`step-circle ${s.id <= step ? "active" : ""} ${s.id < step ? "completed" : ""
                                                }`}
                                        >
                                            {s.id < step ? <CheckCircle2 size={24} /> : s.id}
                                        </div>
                                        <span className={`step-label-text ${s.id <= step ? "active-text" : ""}`}>{s.label}</span>
                                    </div>
                                    {idx < 2 && (
                                        <div className={`step-line-new ${s.id < step ? "active-line" : ""}`} />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <AnimatePresence mode="wait">
                    {/* Step 1: Career Goal */}
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <div className="career-title-section">
                                <h1>What's your career goal?</h1>
                                <p>We'll create a personalized preparation plan for you</p>
                            </div>

                            <div className="career-form">
                                <label className="career-label">Select Your Goal</label>
                                <div className="career-grid-2">
                                    {careerGoals.map((goal) => {
                                        const Icon = goal.icon;
                                        return (
                                            <div
                                                key={goal.id}
                                                className={`career-card-radio ${careerGoal === goal.id ? "selected" : ""
                                                    }`}
                                                onClick={() => setCareerGoal(goal.id)}
                                            >
                                                <div className="radio-circle">
                                                    <div className="radio-circle-inner" />
                                                </div>
                                                <div className="card-content">
                                                    <h3>
                                                        <Icon size={18} color="#ec4899" />
                                                        {goal.label}
                                                    </h3>
                                                    <p>{goal.description}</p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="career-input-group">
                                    <label className="career-label">Target Role (Optional)</label>
                                    <input
                                        type="text"
                                        className="career-input"
                                        placeholder="e.g., Software Engineer, Data Analyst"
                                        value={targetRole}
                                        onChange={(e) => setTargetRole(e.target.value)}
                                    />
                                </div>

                                <button
                                    className="career-btn career-btn-primary"
                                    onClick={() => setStep(2)}
                                >
                                    Continue
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {/* Step 2: Company Selection */}
                    {step === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <div className="career-title-section">
                                <h1>Select target companies</h1>
                                <p>Choose companies you want to prepare for (select multiple)</p>
                            </div>

                            <div className="career-grid-2">
                                {companies.map((company) => (
                                    <motion.div
                                        key={company.id}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => toggleCompany(company.id)}
                                        className={`company-card ${selectedCompanies.includes(company.id) ? "selected" : ""
                                            }`}
                                    >
                                        <div className="company-header">
                                            <div className="company-info">
                                                <div className="company-logo">{company.logo}</div>
                                                <div className="company-name">
                                                    <h3>{company.name}</h3>
                                                    <p>{company.avgPackage}</p>
                                                </div>
                                            </div>
                                            <div className="company-check">
                                                {selectedCompanies.includes(company.id) && (
                                                    <CheckCircle2 size={14} color="white" />
                                                )}
                                            </div>
                                        </div>
                                        <div className="company-meta">
                                            <span className="meta-tag difficulty">
                                                {company.difficulty}
                                            </span>
                                            <span className="meta-tag">
                                                {company.rounds.length} rounds
                                            </span>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            <div className="actions-row">
                                <button
                                    className="career-btn career-btn-outline"
                                    onClick={() => setStep(1)}
                                >
                                    Back
                                </button>
                                <button
                                    className="career-btn career-btn-primary"
                                    onClick={() => setStep(3)}
                                    disabled={selectedCompanies.length === 0}
                                >
                                    Continue ({selectedCompanies.length} selected)
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {/* Step 3: Duration */}
                    {step === 3 && (
                        <motion.div
                            key="step3"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <div className="career-title-section">
                                <h1>How much time do you have?</h1>
                                <p>We'll adjust the preparation intensity accordingly</p>
                            </div>

                            <div className="duration-grid">
                                {[
                                    { value: "7", label: "1 Week", intensity: "Intensive" },
                                    { value: "15", label: "2 Weeks", intensity: "Fast-paced" },
                                    { value: "30", label: "1 Month", intensity: "Balanced" },
                                    { value: "60", label: "2 Months", intensity: "Thorough" },
                                ].map((option) => (
                                    <div
                                        key={option.value}
                                        className={`duration-card ${duration === option.value ? "selected" : ""
                                            }`}
                                        onClick={() => setDuration(option.value)}
                                    >
                                        <Calendar className="duration-icon" size={24} />
                                        <h3>{option.label}</h3>
                                        <p>{option.intensity}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="ai-note-box">
                                <Sparkles size={20} color="#ec4899" />
                                <div>
                                    <h4>AI-Powered Plan</h4>
                                    <p style={{ fontSize: "13px", opacity: 0.8 }}>
                                        Your plan will include daily tasks, interview questions, resume
                                        tips, and company-specific preparation strategies.
                                    </p>
                                </div>
                            </div>

                            <div className="actions-row">
                                <button
                                    className="career-btn career-btn-outline"
                                    onClick={() => setStep(2)}
                                >
                                    Back
                                </button>
                                <button
                                    className="career-btn career-btn-primary"
                                    onClick={generatePlan}
                                    disabled={isGenerating}
                                >
                                    {isGenerating ? (
                                        <>Generating Plan...</>
                                    ) : (
                                        <>
                                            <Sparkles size={18} style={{ marginRight: "8px" }} />
                                            Generate My Plan
                                        </>
                                    )}
                                </button>
                            </div>

                            {isGenerating && (
                                <div className="loading-box">
                                    <div className="progress-bar">
                                        <div className="progress-fill" />
                                    </div>
                                    <p style={{ opacity: 0.7, fontSize: "14px" }}>
                                        Analyzing requirements and creating your personalized roadmap...
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* Step 4: Generated Plan */}
                    {step === 4 && generatedPlan && (
                        <motion.div
                            key="step4"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <div className="career-title-section">
                                <div
                                    style={{
                                        display: "inline-flex",
                                        padding: "15px",
                                        background: "rgba(236,72,153,0.15)",
                                        borderRadius: "50%",
                                        marginBottom: "15px",
                                    }}
                                >
                                    <CheckCircle2 size={32} color="#ec4899" />
                                </div>
                                <h1>Your Career Plan is Ready!</h1>
                                <p>
                                    {duration}-day preparation roadmap for {selectedCompanies.length}{" "}
                                    companies
                                </p>
                            </div>

                            {/* TABS HEADER */}
                            <div className="tabs-list">
                                {[
                                    { id: "roadmap", icon: Target, label: "Roadmap" },
                                    { id: "resume", icon: FileText, label: "Resume" },
                                    { id: "interview", icon: Users, label: "Interview" },
                                    { id: "companies", icon: Building2, label: "Companies" },
                                ].map((tab) => {
                                    const Icon = tab.icon;
                                    return (
                                        <button
                                            key={tab.id}
                                            className={`tab-trigger ${activeTab === tab.id ? "active" : ""
                                                }`}
                                            onClick={() => setActiveTab(tab.id)}
                                        >
                                            <Icon size={16} />
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* TAB CONTENT: ROADMAP */}
                            {activeTab === "roadmap" && (
                                <div className="tab-content">
                                    {generatedPlan.roadmap.map((day, index) => (
                                        <motion.div
                                            key={day.day}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="roadmap-item"
                                        >
                                            <div className="roadmap-header">
                                                <h3>{day.title}</h3>
                                                <span className="day-badge">Day {day.day}</span>
                                            </div>
                                            <div className="roadmap-tasks">
                                                {day.tasks.map((task, taskIndex) => {
                                                    const TaskIcon = getTaskIcon(task.type);
                                                    return (
                                                        <div key={taskIndex} className="roadmap-task">
                                                            <TaskIcon size={16} className="task-icon" />
                                                            <div>
                                                                <p style={{ fontSize: "14px", margin: 0 }}>
                                                                    {task.task}
                                                                </p>
                                                                <p className="task-time">
                                                                    <Clock size={12} />
                                                                    {task.duration}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            <div className="roadmap-tip">💡 {day.tip}</div>
                                        </motion.div>
                                    ))}
                                    {parseInt(duration) > 14 && (
                                        <p style={{ textAlign: "center", opacity: 0.5 }}>
                                            + {parseInt(duration) - 14} more days of preparation...
                                        </p>
                                    )}
                                </div>
                            )}

                            {activeTab === "resume" && (
                                <div className="tab-content">
                                    {generatedPlan.resumeGuide.map((section, index) => (
                                        <motion.div
                                            key={section.title}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                            className="guide-card"
                                        >
                                            <h3
                                                style={{
                                                    marginBottom: "15px",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "10px",
                                                }}
                                            >
                                                <FileText size={20} color="#ec4899" />
                                                {section.title}
                                            </h3>

                                            <div>
                                                <p className="guide-section-title">TIPS</p>
                                                <ul className="tip-list">
                                                    {section.tips.map((tip, i) => (
                                                        <li key={i}>
                                                            <CheckCircle2
                                                                size={16}
                                                                color="#22c55e"
                                                                style={{ flexShrink: 0, marginTop: "2px" }}
                                                            />
                                                            {tip}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                            <div>
                                                <p className="guide-section-title">EXAMPLES</p>
                                                {section.examples.map((example, i) => (
                                                    <div key={i} className="example-box">
                                                        "{example}"
                                                    </div>
                                                ))}
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}

                            {activeTab === "interview" && (
                                <div className="tab-content">
                                    <div className="guide-card">
                                        <h3
                                            style={{
                                                marginBottom: "20px",
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "10px",
                                            }}
                                        >
                                            <MessageSquare size={20} color="#ec4899" />
                                            Interview Success Tips
                                        </h3>
                                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                            {generatedPlan.interviewTips.map((tip, index) => (
                                                <div
                                                    key={index}
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "12px",
                                                        padding: "10px",
                                                        background: "rgba(255,255,255,0.05)",
                                                        borderRadius: "8px",
                                                        fontSize: "14px",
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            width: "24px",
                                                            height: "24px",
                                                            background: "rgba(236,72,153,0.2)",
                                                            color: "#ec4899",
                                                            borderRadius: "50%",
                                                            display: "flex",
                                                            justifyContent: "center",
                                                            alignItems: "center",
                                                            fontSize: "12px",
                                                            fontWeight: "bold",
                                                        }}
                                                    >
                                                        {index + 1}
                                                    </span>
                                                    {tip}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === "companies" && (
                                <div className="tab-content">
                                    {generatedPlan.companyInsights.map((insight, index) => (
                                        <motion.div
                                            key={insight.company}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="guide-card"
                                        >
                                            <h3
                                                style={{
                                                    marginBottom: "15px",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "10px",
                                                }}
                                            >
                                                <Building2 size={20} color="#ec4899" />
                                                {insight.company} Preparation
                                            </h3>
                                            <div className="career-grid-2">
                                                <div>
                                                    <p className="guide-section-title">FOCUS AREAS</p>
                                                    <ul className="tip-list">
                                                        {insight.focus.map((item, i) => (
                                                            <li key={i}>
                                                                <Target size={14} color="#ec4899" />
                                                                {item}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                                <div>
                                                    <p className="guide-section-title">COMMON QUESTIONS</p>
                                                    <ul className="tip-list">
                                                        {insight.commonQuestions.map((q, i) => (
                                                            <li key={i}>
                                                                <Code size={14} color="#3b82f6" />
                                                                {q}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}

                            <div className="actions-row">
                                <button
                                    className="career-btn career-btn-outline"
                                    onClick={() => {
                                        setStep(1);
                                        setGeneratedPlan(null);
                                        setSelectedCompanies([]);
                                    }}
                                >
                                    Create New Plan
                                </button>
                                <button className="career-btn career-btn-primary">
                                    Save to Dashboard
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
};

export default CareerPlan;

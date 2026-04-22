import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, Download, Share2, CheckCircle, MapPin, Clock, Target, Calendar, Lightbulb, Sparkles, Zap } from "lucide-react";
import "./PlanView.css";

const PlanView = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [plan, setPlan] = useState(null);
    const [loading, setLoading] = useState(true);
    const [completedTasks, setCompletedTasks] = useState({});

    useEffect(() => {
        // Try to get plan from location state first
        if (location.state?.plan) {
            setPlan(location.state.plan);
            setLoading(false);
        } else {
            // Fetch plan from API if not in state
            fetchPlan();
        }
    }, [id, location.state]);

    const fetchPlan = async () => {
        const token = localStorage.getItem("token");
        try {
            const response = await fetch(`http://localhost:5000/api/plans/${id}`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
            const data = await response.json();
            setPlan({
                ...data.data,
                id: data._id,
                category: data.type,
                createdAt: data.createdAt
            });
        } catch (error) {
            console.error("Error fetching plan:", error);
        } finally {
            setLoading(false);
        }
    };

    const toggleTaskCompletion = (phaseIndex, taskIndex) => {
        const key = `${phaseIndex}-${taskIndex}`;
        setCompletedTasks(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    const downloadPDF = () => {
        // Simple PDF generation (can be enhanced with a library like jsPDF)
        const content = generatePlanText();
        const element = document.createElement("a");
        element.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent(content));
        element.setAttribute("download", `${plan.title || 'plan'}.txt`);
        element.style.display = "none";
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    };

    const generatePlanText = () => {
        if (!plan) return "";
        
        let text = `📋 PLAN: ${plan.title || plan.goalSummary}\n`;
        text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
        text += `Duration: ${plan.duration || 'N/A'}\n`;
        text += `Type: ${plan.type || plan.category || plan.planType || 'General'}\n`;
        if (plan.createdAt) text += `Created: ${new Date(plan.createdAt).toLocaleDateString()}\n`;
        text += `\n`;

        // Description (AI plans)
        if (plan.description) {
            text += `📌 Description:\n${plan.description}\n\n`;
        }

        if (plan.planApproach) {
            text += `📌 Approach:\n${plan.planApproach}\n\n`;
        }

        if (plan.keyMilestones && plan.keyMilestones.length > 0) {
            text += `🎯 Key Milestones:\n`;
            plan.keyMilestones.forEach((milestone, i) => {
                text += `${i + 1}. ${milestone}\n`;
            });
            text += `\n`;
        }

        // Phase-based plan
        if (plan.plan && plan.plan.length > 0) {
            text += `📝 Plan Details:\n`;
            plan.plan.forEach((phase, idx) => {
                text += `\n${idx + 1}. ${phase.phase}\n`;
                text += `   Focus: ${phase.focus}\n`;
                text += `   Tasks:\n`;
                phase.tasks.forEach((task, taskIdx) => {
                    text += `   - ${task.task} (${task.duration})\n`;
                    text += `     ${task.description}\n`;
                });
            });
            text += `\n`;
        }

        // Day-wise plan (AI-generated)
        if (plan.days && plan.days.length > 0) {
            text += `📅 Day-wise Plan:\n`;
            plan.days.forEach((day) => {
                text += `\n━━━ Day ${day.day}: ${day.theme} ━━━\n`;
                if (day.activities && day.activities.length > 0) {
                    text += `  Activities:\n`;
                    day.activities.forEach((act) => {
                        text += `    ✅ ${act}\n`;
                    });
                }
                if (day.schedule) {
                    text += `  Schedule:\n`;
                    if (day.schedule.morning) text += `    🌅 Morning: ${day.schedule.morning}\n`;
                    if (day.schedule.afternoon) text += `    ☀️ Afternoon: ${day.schedule.afternoon}\n`;
                    if (day.schedule.evening) text += `    🌙 Evening: ${day.schedule.evening}\n`;
                }
                if (day.tips) {
                    text += `  💡 Tip: ${day.tips}\n`;
                }
            });
            text += `\n`;
        }

        if (plan.resources && plan.resources.length > 0) {
            text += `📚 Resources:\n`;
            plan.resources.forEach((res, i) => {
                text += `${i + 1}. ${res}\n`;
            });
            text += `\n`;
        }

        if (plan.tips && plan.tips.length > 0) {
            text += `💡 Tips for Success:\n`;
            plan.tips.forEach((tip, i) => {
                text += `${i + 1}. ${tip}\n`;
            });
            text += `\n`;
        }

        // Motivational Message (AI plans)
        if (plan.motivationalMessage) {
            text += `✨ Motivation:\n${plan.motivationalMessage}\n\n`;
        }

        // Summary (AI plans)
        if (plan.summary) {
            text += `📊 Summary:\n${plan.summary}\n`;
        }

        return text;
    };

    if (loading) {
        return (
            <div className="plan-view-loading">
                <div className="spinner"></div>
                <p>Loading your plan...</p>
            </div>
        );
    }

    if (!plan) {
        return (
            <div className="plan-view-error">
                <h2>Plan not found</h2>
                <button onClick={() => navigate("/plans")} className="back-link">
                    ← Back to Plans
                </button>
            </div>
        );
    }

    return (
        <div className="plan-view-container">
            {/* Header */}
            <div className="pv-header">
                <button className="pv-back-btn" onClick={() => navigate("/plans")}>
                    <ArrowLeft size={20} />
                    Back
                </button>
                <div className="pv-title-section">
                    <h1>{plan.title || plan.goalSummary}</h1>
                    <p className="pv-meta">
                        {plan.duration} • {new Date(plan.createdAt).toLocaleDateString()}
                    </p>
                </div>
                <div className="pv-actions">
                    <button className="action-btn" title="Download" onClick={downloadPDF}>
                        <Download size={18} />
                    </button>
                    <button className="action-btn" title="Share">
                        <Share2 size={18} />
                    </button>
                </div>
            </div>

            {/* Plan Type Badge */}
            {plan.type && (
                <div className="pv-section pv-type-badge-section">
                    <div className="pv-type-badge">
                        <Zap size={16} /> {plan.type}
                    </div>
                    {plan.description && <p className="pv-description">{plan.description}</p>}
                </div>
            )}

            {/* Plan Approach */}
            {plan.planApproach && (
                <div className="pv-section approach-section">
                    <h2>📌 Plan Approach</h2>
                    <p className="approach-text">{plan.planApproach}</p>
                </div>
            )}

            {/* Key Milestones */}
            {plan.keyMilestones && plan.keyMilestones.length > 0 && (
                <div className="pv-section milestones-section">
                    <h2>🎯 Key Milestones</h2>
                    <div className="milestones-grid">
                        {plan.keyMilestones.map((milestone, index) => (
                            <div key={index} className="milestone-card">
                                <div className="milestone-number">{index + 1}</div>
                                <p>{milestone}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Detailed Plan (phase-based) */}
            {plan.plan && plan.plan.length > 0 && (
                <div className="pv-section plan-details-section">
                    <h2>📝 Plan Details</h2>
                    <div className="phases-container">
                        {plan.plan.map((phase, phaseIndex) => (
                            <div key={phaseIndex} className="phase-card">
                                <div className="phase-header">
                                    <h3>{phase.phase}</h3>
                                    <p className="phase-focus">{phase.focus}</p>
                                </div>

                                <div className="tasks-list">
                                    {phase.tasks && phase.tasks.map((task, taskIndex) => {
                                        const taskKey = `${phaseIndex}-${taskIndex}`;
                                        const isCompleted = completedTasks[taskKey];

                                        return (
                                            <div key={taskIndex} className={`task-item ${isCompleted ? 'completed' : ''}`}>
                                                <div
                                                    className="task-checkbox"
                                                    onClick={() => toggleTaskCompletion(phaseIndex, taskIndex)}
                                                >
                                                    {isCompleted && <CheckCircle size={20} />}
                                                </div>
                                                <div className="task-content">
                                                    <div className="task-header">
                                                        <h4>{task.task}</h4>
                                                        <span className="task-duration">
                                                            <Clock size={14} />
                                                            {task.duration}
                                                        </span>
                                                    </div>
                                                    <p className="task-description">{task.description}</p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Day-wise Plan (AI-generated) */}
            {plan.days && plan.days.length > 0 && (
                <div className="pv-section pv-daywise-section">
                    <h2><Calendar size={22} /> Day-wise Plan</h2>
                    <div className="pv-days-container">
                        {plan.days.map((day, dIdx) => (
                            <div key={dIdx} className="pv-day-card">
                                <div className="pv-day-header">
                                    <div className="pv-day-number">Day {day.day}</div>
                                    <h3>{day.theme}</h3>
                                </div>
                                <div className="pv-day-body">
                                    {day.activities && day.activities.length > 0 && (
                                        <div className="pv-activities">
                                            <h4>Activities</h4>
                                            {day.activities.map((act, i) => (
                                                <div key={i} className="pv-activity-item">
                                                    <CheckCircle size={16} />
                                                    <span>{act}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    {day.schedule && (
                                        <div className="pv-schedule-grid">
                                            <div className="pv-time-slot">
                                                <span className="pv-time-label">Morning</span>
                                                <span className="pv-time-value">{day.schedule.morning || 'Flexible'}</span>
                                            </div>
                                            <div className="pv-time-slot">
                                                <span className="pv-time-label">Afternoon</span>
                                                <span className="pv-time-value">{day.schedule.afternoon || 'Flexible'}</span>
                                            </div>
                                            <div className="pv-time-slot">
                                                <span className="pv-time-label">Evening</span>
                                                <span className="pv-time-value">{day.schedule.evening || 'Flexible'}</span>
                                            </div>
                                        </div>
                                    )}
                                    {day.tips && (
                                        <div className="pv-tip-box">
                                            <Lightbulb size={18} />
                                            <span>{day.tips}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Motivational Message (AI plans) */}
            {plan.motivationalMessage && (
                <div className="pv-section pv-motivation-section">
                    <div className="pv-motivation-strip">
                        <Sparkles size={22} color="#3b82f6" />
                        <p>{plan.motivationalMessage}</p>
                    </div>
                </div>
            )}

            {/* Summary (AI plans) */}
            {plan.summary && (
                <div className="pv-section pv-summary-section">
                    <h2>📊 Summary</h2>
                    <p className="pv-summary-text">{plan.summary}</p>
                </div>
            )}

            {/* Resources */}
            {plan.resources && plan.resources.length > 0 && (
                <div className="pv-section resources-section">
                    <h2>📚 Resources</h2>
                    <ul className="resources-list">
                        {plan.resources.map((resource, index) => (
                            <li key={index}>
                                <span className="resource-icon">📖</span>
                                {resource}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Success Metrics */}
            {plan.successMetrics && plan.successMetrics.length > 0 && (
                <div className="pv-section metrics-section">
                    <h2>✅ Success Metrics</h2>
                    <ul className="metrics-list">
                        {plan.successMetrics.map((metric, index) => (
                            <li key={index}>
                                <Target size={16} />
                                {metric}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Tips */}
            {plan.tips && plan.tips.length > 0 && (
                <div className="pv-section tips-section">
                    <h2>💡 Tips for Success</h2>
                    <ul className="tips-list">
                        {plan.tips.map((tip, index) => (
                            <li key={index}>
                                <span className="tip-number">{index + 1}</span>
                                <p>{tip}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Footer Actions */}
            <div className="pv-footer">
                <button className="btn-back" onClick={() => navigate("/plans")}>
                    ← Back to All Plans
                </button>
            </div>
        </div>
    );
};

export default PlanView;

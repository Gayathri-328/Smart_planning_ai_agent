import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useReminders } from "../context/ReminderContext";
import "./Plans.css";
import {
    ArrowLeft,
    MapPin,
    GraduationCap,
    Calendar,
    Clock,
    Trash2,
    BellRing,
    AlertCircle,
    CheckCircle2
} from "lucide-react";
import { motion } from "framer-motion";

const Plans = () => {
    const navigate = useNavigate();
    const { reminders, deleteReminder, toggleReminder } = useReminders();

    const [plans, setPlans] = useState([]);
    const [activeTab, setActiveTab] = useState("all");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPlans();
    }, []);

    const fetchPlans = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        try {
            const response = await fetch("http://localhost:5000/api/plans", {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
            const data = await response.json();
            setPlans(data);
        } catch (error) {
            console.error("Error fetching plans:", error);
        } finally {
            setLoading(false);
        }
    };

    const deletePlan = async (id) => {
        const token = localStorage.getItem("token");
        try {
            await fetch(`http://localhost:5000/api/plans/${id}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
            setPlans(plans.filter(p => p._id !== id));
        } catch (error) {
            console.error("Error deleting plan:", error);
        }
    };

    const allPlans = plans.map(p => ({
        ...p.data,
        id: p._id,
        category: p.type,
        createdAt: p.createdAt
    }));

    return (
        <div className="plans-root">
            <header className="plans-header">
                <button className="back-btn" onClick={() => navigate("/dashboard")}>
                    <ArrowLeft size={20} />
                    Back to Dashboard
                </button>
                <h1>Your Plans & Reminders</h1>
            </header>

            <div className="plans-container">
                {/* TABS */}
                <div className="plans-tabs">
                    <button
                        className={`tab-btn ${activeTab === "all" ? "active" : ""}`}
                        onClick={() => setActiveTab("all")}
                    >
                        All Plans
                    </button>
                    <button
                        className={`tab-btn ${activeTab === "reminders" ? "active" : ""}`}
                        onClick={() => setActiveTab("reminders")}
                    >
                        Reminders ({reminders.length})
                    </button>
                </div>

                <div className="plans-content">
                    {activeTab === "all" && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="plans-grid"
                        >
                            {allPlans.length === 0 ? (
                                <div className="empty-state">
                                    <div className="empty-icon">📂</div>
                                    <h3>No saved plans yet</h3>
                                    <p>Generate a Tour or Academic plan to see it here.</p>
                                    <button onClick={() => navigate("/dashboard")} className="create-link">
                                        Create New Plan
                                    </button>
                                </div>
                            ) : (
                                allPlans.map((plan) => (
                                    <div 
                                        key={plan.id} 
                                        className={`saved-plan-card ${plan.category}`}
                                        onClick={() => navigate(`/plan-view/${plan.id}`, { state: { plan } })}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <div className="card-header">
                                            <div className="plan-badge">
                                                {plan.category === "tour" ? <MapPin size={14} /> : <GraduationCap size={14} />}
                                                {plan.category === "tour" ? "Tour Plan" : "Academic Plan"}
                                            </div>
                                            <button
                                                className="delete-btn"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    deletePlan(plan.id);
                                                }}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>

                                        <div className="card-body">
                                            {loading ? <div className="loader">Loading...</div> : null}
                                            {plan.category === "tour" ? (
                                                <>
                                                    <h2>{plan.toCity} Trip</h2>
                                                    <div className="plan-detail fa-center">
                                                        <Calendar size={14} />
                                                        <span>{new Date(plan.travelDate).toLocaleDateString()}</span>
                                                    </div>
                                                    <div className="plan-meta">
                                                        <span>{plan.days} Days</span>
                                                        <span>•</span>
                                                        <span>{plan.budgetType}</span>
                                                    </div>
                                                    <div className="plan-cost">
                                                        Build Est: ₹{plan.totalBudget.toLocaleString()}
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <h2>{plan.title || "Custom Plan"}</h2>
                                                    <div className="plan-detail fa-center">
                                                        <Clock size={14} />
                                                        <span>{plan.duration || "Custom Duration"}</span>
                                                    </div>
                                                    <div className="plan-meta">
                                                        <span>{plan.planType || "General"}</span>
                                                        <span>•</span>
                                                        <span>{plan.keyMilestones?.length || 0} Milestones</span>
                                                    </div>
                                                    <div className="plan-progress">
                                                        <div className="progress-bar" style={{ width: '100%' }}></div>
                                                    </div>
                                                </>
                                            )}
                                        </div>

                                        <div className="card-footer">
                                            <span className="date-created">
                                                Created: {new Date(plan.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </motion.div>
                    )}

                    {activeTab === "reminders" && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="reminders-list"
                        >
                            {reminders.length === 0 ? (
                                <div className="empty-state">
                                    <div className="empty-icon">🔔</div>
                                    <h3>No active reminders</h3>
                                    <p>Set reminders for your tasks to stay on track.</p>
                                    <button onClick={() => navigate("/reminders")} className="create-link">
                                        Manage Reminders
                                    </button>
                                </div>
                            ) : (
                                reminders.map((reminder) => (
                                    <div key={reminder.id} className={`reminder-item ${reminder.isActive ? 'active' : 'completed'}`}>
                                        <div
                                            className="check-circle"
                                            onClick={() => toggleReminder(reminder.id)}
                                        >
                                            {reminder.isActive ? <div className="circle-outline" /> : <CheckCircle2 className="check-icon" />}
                                        </div>
                                        <div className="reminder-content">
                                            <h4>{reminder.text}</h4>
                                            <p>{new Date(reminder.date).toLocaleString()}</p>
                                        </div>
                                        <button className="delete-icon" onClick={() => deleteReminder(reminder.id)}>
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Plans;

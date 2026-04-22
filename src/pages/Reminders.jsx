import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    Bell,
    ArrowLeft,
    BellRing,
    Clock,
    Calendar,
    Trash2,
    Plus,
    X,
    Check,
    Volume2,
    AlertCircle
} from "lucide-react";
import { useReminders } from "../context/ReminderContext";
import "./Reminders.css";

const Reminders = () => {
    const { 
        reminders, 
        addReminder, 
        deleteReminder, 
        toggleReminder, 
        activeNotification, 
        dismissNotification,
        requestNotificationPermission 
    } = useReminders();
    const activeReminders = reminders.filter((r) => r.isActive).length;

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [notificationEnabled, setNotificationEnabled] = useState(false);
    const [newReminder, setNewReminder] = useState({
        title: "",
        hour: "",
        minute: "",
        ampm: "AM",
        date: "",
        expiryDate: "",
        category: "academic" // academic, skill, career
    });

    useEffect(() => {
        // Check if notifications are enabled
        const isEnabled = 'Notification' in window && Notification.permission === 'granted';
        setNotificationEnabled(isEnabled);
    }, []);

    // Helper function to format time display
    const formatTimeDisplay = (hour, minute, ampm) => {
        if (!hour || !minute) return '';
        return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')} ${ampm}`;
    };

    // Helper function to convert 12-hour AM/PM to 24-hour format for storage
    const convertTo24Hour = (hour, ampm) => {
        let hour24 = parseInt(hour);
        if (ampm === 'PM' && hour24 !== 12) hour24 += 12;
        if (ampm === 'AM' && hour24 === 12) hour24 = 0;
        return hour24.toString().padStart(2, '0');
    };

    // Helper function to convert 24-hour to 12-hour AM/PM for display
    const convert24To12Hour = (time24) => {
        if (!time24) return '';
        const [hours, minutes] = time24.split(':');
        let hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour.toString().padStart(2, '0')}:${minutes} ${ampm}`;
    };

    // Helper function to format date
    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const handleAdd = () => {
        if (!newReminder.title || !newReminder.hour || !newReminder.minute || !newReminder.date || !newReminder.expiryDate) return;
        if (new Date(newReminder.date) > new Date(newReminder.expiryDate)) {
            alert('Expiry date must be after start date');
            return;
        }
        
        // Convert 12-hour to 24-hour format for internal storage
        const hour24 = convertTo24Hour(newReminder.hour, newReminder.ampm);
        const reminderToAdd = {
            ...newReminder,
            time: `${hour24}:${newReminder.minute.toString().padStart(2, '0')}`
        };
        
        addReminder(reminderToAdd);
        setNewReminder({ title: "", hour: "", minute: "", ampm: "AM", date: "", expiryDate: "", category: "academic" });
        setIsDialogOpen(false);
    };

    const handleEnableNotifications = async () => {
        const granted = await requestNotificationPermission();
        setNotificationEnabled(granted);
    };

    const categories = {
        academic: { color: "#3b82f6", icon: <Calendar size={16} /> },
        skill: { color: "#a855f7", icon: <Clock size={16} /> },
        career: { color: "#ec4899", icon: <Bell size={16} /> }
    };

    return (
        <div className="reminders-page">
            <div className="reminders-bg-overlay"></div>
            {/* Active Notification Toast */}
            <AnimatePresence>
                {activeNotification && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        className="notification-toast"
                    >
                        <div className="notification-content">
                            <div className="notification-icon">
                                <Volume2 size={24} />
                            </div>
                            <div className="notification-text">
                                <h4 className="notification-title">🔔 Reminder!</h4>
                                <p className="notification-message">{activeNotification.title}</p>
                                <span className="notification-time">⏰ {convert24To12Hour(activeNotification.time)} • {formatDate(activeNotification.date)}</span>
                            </div>
                            <button className="notification-close" onClick={dismissNotification}>
                                <X size={20} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header */}
            <header className="reminders-header">
                <div className="header-container">
                    <Link to="/dashboard">
                        <button className="icon-btn-ghost">
                            <ArrowLeft size={20} />
                        </button>
                    </Link>
                    <div className="brand-badge">
                        <div className="logo-box">
                            <Bell size={20} color="white" />
                        </div>
                        <span className="brand-text">SmartPlan AI</span>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="reminders-main">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    {/* Title Section */}
                    <div className="title-area">
                        <div className="main-icon-circle">
                            <BellRing size={32} color="#ffffff" />
                        </div>
                        <h1>Smart Reminders</h1>
                        <p>Set up daily alarms and notifications for your study tasks</p>
                    </div>

                    {/* Stats Grid */}
                    <div className="stats-grid">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.1 }}
                            className="stat-card"
                        >
                            <div className="stat-icon purple">
                                <Bell size={20} />
                            </div>
                            <div className="stat-info">
                                <strong>{reminders.length}</strong>
                                <span>Total Reminders</span>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="stat-card"
                        >
                            <div className="stat-icon green">
                                <Clock size={20} />
                            </div>
                            <div className="stat-info">
                                <strong>{activeReminders}</strong>
                                <span>Active Reminders</span>
                            </div>
                        </motion.div>
                    </div>

                    {/* Controls */}
                    <div className="list-header">
                        <h2>Your Reminders</h2>
                        <div className="header-buttons">
                            {!notificationEnabled && (
                                <button 
                                    className="enable-notification-btn" 
                                    onClick={handleEnableNotifications}
                                >
                                    <Volume2 size={14} /> Enable Notifications
                                </button>
                            )}
                            {notificationEnabled && (
                                <span className="notification-enabled">
                                    <Volume2 size={14} /> Notifications ON
                                </span>
                            )}
                            <button className="add-btn" onClick={() => setIsDialogOpen(true)}>
                                <Plus size={16} /> New Reminder
                            </button>
                        </div>
                    </div>

                    {/* List */}
                    <div className="reminder-list">
                        <AnimatePresence>
                            {reminders.length === 0 ? (
                                <div className="empty-list">No reminders set yet. Add one!</div>
                            ) : (
                                reminders.map((r) => (
                                    <motion.div
                                        key={r.id}
                                        layout
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        className={`reminder-item ${!r.isActive ? 'inactive' : ''}`}
                                    >
                                        <div className="reminder-left">
                                            <div className="reminder-icon" style={{ background: '#ffffff22', color: '#ffffff' }}>
                                                {categories[r.category]?.icon}
                                            </div>
                                            <div>
                                                <h4>{r.title}</h4>
                                                <span className="reminder-time">{convert24To12Hour(r.time)} • {formatDate(r.date)}</span>
                                                <span className="reminder-expiry">Until: {formatDate(r.expiryDate)}</span>
                                            </div>
                                        </div>
                                        <div className="reminder-actions">
                                            <button className={`toggle-btn ${r.isActive ? 'active' : ''}`} onClick={() => toggleReminder(r.id)}>
                                                {r.isActive ? 'ON' : 'OFF'}
                                            </button>
                                            <button className="del-btn" onClick={() => deleteReminder(r.id)}>
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Tips Section */}
                    <div className="tips-box">
                        <h3>💡 Pro Tips</h3>
                        <ul>
                            <li>✓ Enable browser notifications for sound alerts</li>
                            <li>✓ Set reminders 10 minutes before study time</li>
                            <li>✓ Notifications trigger at exactly the time you set</li>
                            <li>✓ Keep your browser tab open to receive reminders</li>
                        </ul>
                    </div>
                </motion.div>
            </main>

            {/* Add Dialog Modal */}
            <AnimatePresence>
                {isDialogOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="modal-overlay"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="modal-content"
                        >
                            <div className="modal-header">
                                <h3>Add Reminder</h3>
                                <button onClick={() => setIsDialogOpen(false)}><X size={20} /></button>
                            </div>
                            <div className="modal-body">
                                <label>Title</label>
                                <input
                                    type="text"
                                    placeholder="e.g. React Study Session"
                                    value={newReminder.title}
                                    onChange={(e) => setNewReminder({ ...newReminder, title: e.target.value })}
                                />

                                <label>Start Date</label>
                                <input
                                    type="date"
                                    value={newReminder.date}
                                    onChange={(e) => setNewReminder({ ...newReminder, date: e.target.value })}
                                />

                                <label>Time (Select Hour, Minute & AM/PM)</label>
                                <div className="time-selector">
                                    <input
                                        type="number"
                                        min="1"
                                        max="12"
                                        placeholder="HH"
                                        value={newReminder.hour}
                                        onChange={(e) => setNewReminder({ ...newReminder, hour: e.target.value })}
                                        className="time-input hour-input"
                                    />
                                    <span className="time-separator">:</span>
                                    <input
                                        type="number"
                                        min="0"
                                        max="59"
                                        placeholder="MM"
                                        value={newReminder.minute}
                                        onChange={(e) => setNewReminder({ ...newReminder, minute: e.target.value })}
                                        className="time-input minute-input"
                                    />
                                    <select 
                                        value={newReminder.ampm}
                                        onChange={(e) => setNewReminder({ ...newReminder, ampm: e.target.value })}
                                        className="ampm-select"
                                    >
                                        <option>AM</option>
                                        <option>PM</option>
                                    </select>
                                </div>
                                {newReminder.hour && newReminder.minute && <span className="time-display">{formatTimeDisplay(newReminder.hour, newReminder.minute, newReminder.ampm)}</span>}

                                <label>Expiry Date (till when reminder should notify)</label>
                                <input
                                    type="date"
                                    value={newReminder.expiryDate}
                                    onChange={(e) => setNewReminder({ ...newReminder, expiryDate: e.target.value })}
                                    min={newReminder.date}
                                />

                                <label>Category</label>
                                <div className="category-select">
                                    {Object.keys(categories).map(cat => (
                                        <button
                                            key={cat}
                                            className={newReminder.category === cat ? 'selected' : ''}
                                            onClick={() => setNewReminder({ ...newReminder, category: cat })}
                                            style={{
                                                borderColor: newReminder.category === cat ? '#ffffff' : 'transparent',
                                                background: newReminder.category === cat ? '#ffffff22' : '#334155'
                                            }}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button className="cancel-btn" onClick={() => setIsDialogOpen(false)}>Cancel</button>
                                <button className="save-btn" onClick={handleAdd}>Save Reminder</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Reminders;

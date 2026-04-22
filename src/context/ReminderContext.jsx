import React, { createContext, useContext, useState, useEffect } from "react";

const ReminderContext = createContext();

export const useReminders = () => useContext(ReminderContext);

export const ReminderProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const getStorageKey = (currentUser) => {
        return currentUser ? `smartplan_reminders_${currentUser._id || currentUser.email}` : "smartplan_reminders_guest";
    };

    const [reminders, setReminders] = useState(() => {
        const savedUser = localStorage.getItem("user");
        const parsedUser = savedUser ? JSON.parse(savedUser) : null;
        const saved = localStorage.getItem(getStorageKey(parsedUser));
        return saved ? JSON.parse(saved) : [];
    });

    const [activeNotification, setActiveNotification] = useState(null);
    const [notificationHistory, setNotificationHistory] = useState(new Set());

    // Sync reminders with localStorage when they change
    useEffect(() => {
        localStorage.setItem(getStorageKey(user), JSON.stringify(reminders));
    }, [reminders, user]);

    // Detect user changes (login/logout)
    useEffect(() => {
        const handleUserChange = () => {
            const savedUser = localStorage.getItem("user");
            const parsedUser = savedUser ? JSON.parse(savedUser) : null;
            
            const currentId = user ? (user._id || user.email) : null;
            const newId = parsedUser ? (parsedUser._id || parsedUser.email) : null;

            if (currentId !== newId) {
                setUser(parsedUser);
                const savedReminders = localStorage.getItem(getStorageKey(parsedUser));
                setReminders(savedReminders ? JSON.parse(savedReminders) : []);
            }
        };

        // Listen for storage events (useful for multi-tab or manual localStorage changes)
        window.addEventListener('storage', handleUserChange);
        
        // Also check periodically in case the change happens in the same window (like login)
        const interval = setInterval(handleUserChange, 1000);

        return () => {
            window.removeEventListener('storage', handleUserChange);
            clearInterval(interval);
        };
    }, [user]);

    // Notification scheduler
    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            const currentTime = now.getHours().toString().padStart(2, '0') + ':' + 
                              now.getMinutes().toString().padStart(2, '0');
            const currentDate = now.toISOString().split('T')[0];

            reminders.forEach((reminder) => {
                const reminderDate = reminder.date || currentDate;
                const expiryDate = reminder.expiryDate || currentDate;
                
                // Check if reminder is active, time matches, date is valid, and not already notified today
                if (reminder.isActive && 
                    reminder.time === currentTime && 
                    currentDate >= reminderDate &&
                    currentDate <= expiryDate &&
                    !notificationHistory.has(`${reminder.id}-${currentDate}`)) {
                    
                    // Show notification
                    const notification = {
                        id: reminder.id,
                        title: reminder.title,
                        category: reminder.category,
                        time: reminder.time,
                        date: reminder.date,
                        timestamp: Date.now()
                    };
                    
                    setActiveNotification(notification);
                    setNotificationHistory(prev => new Set(prev).add(`${reminder.id}-${currentDate}`));
                    
                    // Play sound
                    playNotificationSound();
                    
                    // Request browser notification
                    if ('Notification' in window && Notification.permission === 'granted') {
                        new Notification('SmartPlan Reminder', {
                            body: `Time for: ${reminder.title} on ${reminder.date}`,
                            icon: '/vite.svg'
                        });
                    }
                    
                    // Auto-dismiss after 5 seconds
                    setTimeout(() => {
                        setActiveNotification(null);
                    }, 5000);
                }
            });
        }, 30000); // Check every 30 seconds

        return () => clearInterval(interval);
    }, [reminders, notificationHistory]);

    const playNotificationSound = () => {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';

        gain.gain.setValueAtTime(0.3, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    };

    const addReminder = (reminder) => {
        setReminders((prev) => [
            ...prev,
            {
                id: Date.now().toString(),
                createdAt: new Date().toISOString(),
                isActive: true,
                ...reminder,
            },
        ]);
    };

    const deleteReminder = (id) => {
        setReminders((prev) => prev.filter((r) => r.id !== id));
    };

    const toggleReminder = (id) => {
        setReminders((prev) =>
            prev.map((r) => (r.id === id ? { ...r, isActive: !r.isActive } : r))
        );
    };

    const dismissNotification = () => {
        setActiveNotification(null);
    };

    const requestNotificationPermission = async () => {
        if ('Notification' in window && Notification.permission === 'default') {
            const permission = await Notification.requestPermission();
            return permission === 'granted';
        }
        return Notification.permission === 'granted';
    };

    return (
        <ReminderContext.Provider
            value={{
                reminders,
                addReminder,
                deleteReminder,
                toggleReminder,
                activeNotification,
                dismissNotification,
                requestNotificationPermission
            }}
        >
            {children}
        </ReminderContext.Provider>
    );
};

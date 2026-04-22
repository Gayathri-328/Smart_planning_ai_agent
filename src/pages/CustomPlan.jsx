import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft, Brain, Sparkles, Calendar, Wallet, CheckCircle2, MapPin, Clock, Send, Bot, User, MessageSquare, Lightbulb, Zap
} from "lucide-react";
import "./CustomPlan.css";

const CustomPlan = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState(location.state?.goal || "");
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const textareaRef = useRef(null);

    // Initial trigger if navigated with state
    useEffect(() => {
        if (location.state?.goal && messages.length === 0) {
            handleSend(location.state.goal);
        }
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [input]);

    const handleSend = async (overrideInput = null) => {
        const textStr = overrideInput || input;
        if (!textStr.trim()) return;

        const userMsg = { role: "user", content: textStr };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setIsTyping(true);

        try {
            const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;
            if (!geminiKey) throw new Error("Gemini API Key missing. Please set VITE_GEMINI_API_KEY in your environment variables.");

            const systemPrompt = `
                You are SmartPlan AI, a highly intelligent planning assistant like ChatGPT.
                
                CONVERSATIONAL GUIDELINES:
                1. If the user greets you (e.g., 'hi', 'hello', 'hlo', 'hey'), respond EXACTLY with: "Hey hi! What's the plan today?"
                2. For general conversation or questions, respond naturally and engagingly.
                3. When the user asks for a plan (e.g., 'plan for trip', 'study roadmap', 'daily yoga', 'goa to chennai'), generate a structured JSON plan.
                
                PLANNING GUIDELINES:
                - Detect the plan type (Travel, Study, Workout, Yoga, etc.).
                - Create a detailed, day-by-day structure for multi-day plans, or activity-by-activity for daily plans.
                - When providing a plan, your response MUST be a valid JSON object ONLY.
                
                JSON SCHEMA:
                {
                    "type": "Category",
                    "title": "Title", 
                    "duration": "Duration",
                    "description": "Overview",
                    "days": [
                        { "day": 1, "theme": "...", "activities": [...], "schedule": { "morning": "...", "afternoon": "...", "evening": "..." }, "tips": "..." }
                    ],
                    "motivationalMessage": "...",
                    "summary": "..."
                }
                
                For single-day plans like daily yoga, use days array with one day.
                For travel plans like Goa to Chennai, include travel details in the description.
            `;

            const response = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: systemPrompt + "\n\nUser Message: " + textStr }]
                    }]
                }),
            });

            const data = await response.json();
            if (data.error) throw new Error(data.error.message);

            let content = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
            
            // Clean markdown if Gemini wraps it
            if (content.includes("```json")) {
                content = content.split("```json")[1].split("```")[0].trim();
            } else if (content.includes("```")) {
                content = content.split("```")[1].split("```")[0].trim();
            }

            if (content.startsWith("{")) {
                try {
                    const generatedPlan = JSON.parse(content);
                    setMessages(prev => [...prev, { role: "ai", isPlan: true, content: generatedPlan }]);

                    const token = localStorage.getItem("token");
                    if (token) {
                        fetch("http://localhost:5000/api/plans", {
                            method: "POST",
                            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
                            body: JSON.stringify({
                                type: generatedPlan.type || "General",
                                title: generatedPlan.title,
                                data: generatedPlan
                            })
                        }).catch(e => console.error("Save error", e));
                    }
                } catch (parseError) {
                    console.error("JSON parse error:", parseError);
                    setMessages(prev => [...prev, { role: "ai", isPlan: false, content: "I generated a response but couldn't format it properly. Here's what I have: " + content }]);
                }
            } else {
                setMessages(prev => [...prev, { role: "ai", isPlan: false, content: content }]);
            }
        } catch (error) {
            console.error("Gemini AI Error:", error);
            
            const lowerInput = textStr.toLowerCase().trim();
            
            // CONVERSATIONAL GREETINGS
            if (["hi", "hello", "hey", "hlo", "hi there"].includes(lowerInput)) {
                setMessages(prev => [...prev, { 
                    role: "ai", 
                    isPlan: false, 
                    content: "Hey hi! How can I help you plan your day today? ✨" 
                }]);
                setIsTyping(false);
                return;
            }

            // Enhanced extraction for days, weeks, and months
            let extractedDays = 7;
            let finalDuration = "7 Days";

            const daysMatch = lowerInput.match(/(\d+)\s*day/);
            const weeksMatch = lowerInput.match(/(\d+)\s*week/);
            const monthsMatch = lowerInput.match(/(\d+)\s*month/);

            if (monthsMatch) {
                extractedDays = parseInt(monthsMatch[1]) * 30;
                finalDuration = `${monthsMatch[1]} Month${monthsMatch[1] > 1 ? 's' : ''}`;
            } else if (weeksMatch) {
                extractedDays = parseInt(weeksMatch[1]) * 7;
                finalDuration = `${weeksMatch[1]} Week${weeksMatch[1] > 1 ? 's' : ''}`;
            } else if (daysMatch) {
                extractedDays = parseInt(daysMatch[1]);
                finalDuration = `${extractedDays} Days`;
            }

            // EXPANDED OFFLINE INTELLIGENCE ENGINE
            let mockPlan = {
                type: "General",
                title: `${textStr}`,
                duration: finalDuration,
                description: "Personalized roadmap crafted to help you achieve your goal efficiently.",
                days: [
                    { day: 1, theme: "Foundation", activities: ["Initial research", "Resource gathering"], schedule: { morning: "Planning", afternoon: "Setup", evening: "Review" }, tips: "Focus on consistency." }
                ],
                motivationalMessage: "Success is the sum of small efforts repeated day in and day out.",
                summary: "Your goal is achievable! Follow this structured path."
            };

            // CATEGORY: STUDY & LEARNING
            if (lowerInput.includes("learn") || lowerInput.includes("study") || lowerInput.includes("course") || lowerInput.includes("html") || lowerInput.includes("python") || lowerInput.includes("coding")) {
                mockPlan.type = "Academic";
                mockPlan.duration = finalDuration;
                mockPlan.days = [
                    { day: 1, theme: "Core Fundamentals", activities: ["Study basic syntax", "Install environment", "Hello World project"], schedule: { morning: "Theory", afternoon: "Lab Work", evening: "Doubt Clearing" }, tips: "Master the basics before moving to complexity." },
                    { day: 2, theme: "Intermediate Logic", activities: ["Functions & Logic", "Data structures", "Simple algorithms"], schedule: { morning: "Video Lessons", afternoon: "Practice Code", evening: "Bug Hunting" }, tips: "Break problems into smaller chunks." },
                    { day: 3, theme: "Real-world Application", activities: ["Build a small project", "Review documentation", "Clean code refactor"], schedule: { morning: "Architecture", afternoon: "Building", evening: "Testing" }, tips: "Code every day." }
                ];
            } 
            // CATEGORY: TRAVEL & EXPLORATION
            else if (lowerInput.includes("trip") || lowerInput.includes("visit") || lowerInput.includes("travel") || lowerInput.includes("go to") || lowerInput.includes("tour")) {
                mockPlan.type = "Travel";
                mockPlan.days = [
                    { day: 1, theme: "Arrival & City Intro", activities: ["Hotel check-in", "Local food tour", "Evening city walk"], schedule: { morning: "Travel", afternoon: "Lunch", evening: "Discovery" }, tips: "Always keep local emergency numbers handy." },
                    { day: 2, theme: "Landmarks & Culture", activities: ["Visit top 3 sights", "Museum exploration", "Traditional performance"], schedule: { morning: "Top Landmark", afternoon: "Culture Trip", evening: "Fine Dining" }, tips: "Book tickets in advance online." }
                ];
            }
            // CATEGORY: CAREER & INTERVIEW
            else if (lowerInput.includes("job") || lowerInput.includes("interview") || lowerInput.includes("resume") || lowerInput.includes("career")) {
                mockPlan.type = "Career";
                mockPlan.days = [
                    { day: 1, theme: "Strategy & Branding", activities: ["Resume optimization", "LinkedIn update", "Identify top roles"], schedule: { morning: "Research", afternoon: "Editing", evening: "Networking" }, tips: "Tailor your resume for every role." },
                    { day: 2, theme: "Interview Mastery", activities: ["Mock interview practice", "Behavioral question prep", "Salary research"], schedule: { morning: "Prep", afternoon: "Practice", evening: "Rehab" }, tips: "Confidence comes from preparation." }
                ];
            }
            // CATEGORY: HEALTH & FITNESS
            else if (lowerInput.includes("fitness") || lowerInput.includes("weight") || lowerInput.includes("workout") || lowerInput.includes("gym") || lowerInput.includes("diet")) {
                mockPlan.type = "Health";
                mockPlan.days = [
                    { day: 1, theme: "Mindset & Setup", activities: ["Meal prep for week", "Buy gym gear", "Initial weigh-in"], schedule: { morning: "Planning", afternoon: "Shopping", evening: "Meditation" }, tips: "Nutrition is 70% of the battle." },
                    { day: 2, theme: "Activation", activities: ["45 min full body workout", "High protein breakfast", "10k steps walk"], schedule: { morning: "Workout", afternoon: "Hydration", evening: "Rest" }, tips: "Listen to your body." }
                ];
            }

            setMessages(prev => [...prev, { role: "ai", isPlan: true, isLocal: true, content: mockPlan }]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="custom-plan-page chat-mode">
            <div className="custom-plan-bg-overlay"></div>
            <div className="transparent-caption">Create Your Own Plan</div>

            {/* Penguin walked-path footprints — trailing behind the penguin toward bottom */}
            <div className="penguin-footprints-overlay">
                {[
                    { left: '48.5%', bottom: '9%',  rotate: '-8deg',  delay: '0.0s', scale: 1.0  },
                    { left: '51%',   bottom: '8%',  rotate: '8deg',   delay: '0.15s', scale: 1.0 },
                    { left: '48.5%', bottom: '7%',  rotate: '-8deg',  delay: '0.3s', scale: 0.95 },
                    { left: '51%',   bottom: '6%',  rotate: '8deg',   delay: '0.45s', scale: 0.95},
                    { left: '48.5%', bottom: '5%',  rotate: '-8deg',  delay: '0.6s', scale: 0.9  },
                    { left: '51%',   bottom: '4%',  rotate: '8deg',   delay: '0.75s', scale: 0.9 },
                    { left: '48.5%', bottom: '3%',  rotate: '-8deg',  delay: '0.9s', scale: 0.85 },
                    { left: '51%',   bottom: '2.2%',rotate: '8deg',   delay: '1.05s', scale: 0.85},
                    { left: '48.5%', bottom: '1.4%',rotate: '-8deg',  delay: '1.2s', scale: 0.8  },
                    { left: '51%',   bottom: '0.6%',rotate: '8deg',   delay: '1.35s', scale: 0.8 },
                ].map((fp, i) => (
                    <svg
                        key={i}
                        className="footprint"
                        style={{
                            position: 'absolute',
                            left: fp.left,
                            bottom: fp.bottom,
                            transform: `rotate(${fp.rotate}) scale(${fp.scale})`,
                            animationDelay: fp.delay,
                            transformOrigin: 'center',
                        }}
                        width="20" height="26" viewBox="0 0 22 28" fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        {/* Heel pad */}
                        <ellipse cx="11" cy="22" rx="5" ry="4" fill="rgba(200,230,255,0.7)"/>
                        {/* Toe left */}
                        <ellipse cx="4" cy="13" rx="3" ry="4.5" fill="rgba(200,230,255,0.7)" transform="rotate(-20 4 13)"/>
                        {/* Toe center */}
                        <ellipse cx="11" cy="10" rx="3" ry="5" fill="rgba(200,230,255,0.7)"/>
                        {/* Toe right */}
                        <ellipse cx="18" cy="13" rx="3" ry="4.5" fill="rgba(200,230,255,0.7)" transform="rotate(20 18 13)"/>
                    </svg>
                ))}
            </div>

            <header className="page-header">
                <div className="header-content">
                    <div className="header-left">
                        <button className="back-btn" onClick={() => navigate("/dashboard")}>
                            <ArrowLeft size={20} />
                        </button>
                        <div className="brand">
                            <div className="brain-logo-box">
                                <Brain size={22} color="white" />
                            </div>
                            <span className="brand-text">SmartPlan AI</span>
                        </div>
                    </div>
                </div>
            </header>

            <main className="chat-main-container">
                <div className="chat-wrapper">
                    <div className="chat-messages-area">
                        <AnimatePresence>
                            {messages.length === 0 && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="chat-empty-state"
                                >
                                    <div className="empty-icon-box">
                                        <Sparkles size={40} />
                                    </div>
                                    <h2>How can I help you plan?</h2>
                                    <p>I can create travel itineraries, study schedules, career roadmaps, or any custom plan you need. Just tell me what you want to achieve.</p>
                                </motion.div>
                            )}

                            {messages.map((msg, idx) => (
                                <motion.div 
                                    key={idx} 
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={"chat-row " + msg.role}
                                >
                                    <div className={"chat-avatar " + msg.role}>
                                        {msg.role === 'ai' ? <Bot size={20} /> : <User size={20} />}
                                    </div>
                                    <div className="chat-content">
                                        {msg.isPlan ? (
                                            <div className="ai-bubble-card">
                                                <div className="plan-header">
                                                    <div className="plan-meta-row">
                                                        <div className="plan-type-badge">
                                                            <Zap size={14} /> {msg.content.type}
                                                        </div>
                                                        {msg.isLocal && (
                                                            <div className="local-engine-badge">
                                                                <Bot size={12} /> Local Expert Engine
                                                            </div>
                                                        )}
                                                    </div>
                                                    <h2>{msg.content.title}</h2>
                                                    <div className="plan-meta">
                                                        <span><Calendar size={14} /> {msg.content.duration}</span>
                                                        {msg.content.travelDetails?.totalBudget && (
                                                            <span><Wallet size={14} /> {msg.content.travelDetails.totalBudget}</span>
                                                        )}
                                                    </div>
                                                    <p className="plan-description">{msg.content.description}</p>
                                                </div>

                                                {msg.content.travelDetails?.places && (
                                                    <div className="travel-info">
                                                        <h3><MapPin size={18} /> Places to Visit</h3>
                                                        <div className="places-list">
                                                            {msg.content.travelDetails.places.map((place, i) => (
                                                                <span key={i} className="place-tag">{place}</span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="day-wise-plan">
                                                    {msg.content.days.map((day, dIdx) => (
                                                        <div key={dIdx} className="day-card">
                                                            <div className="day-card-header">
                                                                <div className="day-number-badge">{day.day}</div>
                                                                <h4>{day.theme}</h4>
                                                            </div>
                                                            <div className="day-body">
                                                                <div className="activity-grid">
                                                                    {day.activities.map((act, i) => (
                                                                        <div key={i} className="activity-item">
                                                                            <CheckCircle2 size={16} /> <span>{act}</span>
                                                                        </div>
                                                                    ))}
                                                                </div>

                                                                <div className="schedule-grid">
                                                                    <div className="time-slot">
                                                                        <span className="time-label">Morning</span>
                                                                        <span className="time-value">{day.schedule?.morning || "Flexible"}</span>
                                                                    </div>
                                                                    <div className="time-slot">
                                                                        <span className="time-label">Afternoon</span>
                                                                        <span className="time-value">{day.schedule?.afternoon || "Flexible"}</span>
                                                                    </div>
                                                                    <div className="time-slot">
                                                                        <span className="time-label">Evening</span>
                                                                        <span className="time-value">{day.schedule?.evening || "Flexible"}</span>
                                                                    </div>
                                                                </div>

                                                                <div className="tip-box">
                                                                    <Lightbulb size={18} />
                                                                    <div>{day.tips}</div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="plan-footer">
                                                    <div className="motivation-strip">
                                                        <Sparkles size={20} color="#a855f7" />
                                                        <p>{msg.content.motivationalMessage}</p>
                                                    </div>
                                                    <div className="summary-section">
                                                        <h3>Summary</h3>
                                                        <p>{msg.content.summary}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className={msg.role === 'ai' ? "ai-text-bubble" : "user-bubble"}>
                                                {msg.content}
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            ))}

                            {isTyping && (
                                <motion.div 
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="chat-row ai"
                                >
                                    <div className="chat-avatar ai"><Bot size={20} /></div>
                                    <div className="typing-bubble">
                                        <div className="dots">
                                            <span></span><span></span><span></span>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="chat-input-container">
                        <div className="input-box-wrapper">
                            <textarea
                                ref={textareaRef}
                                className="chat-textarea"
                                placeholder="Build a study plan for IAS, a 7-day trip to Paris, or a fitness roadmap..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                rows={1}
                            />
                            <button
                                className="send-button"
                                onClick={() => handleSend(null)}
                                disabled={!input.trim() || isTyping}
                            >
                                <span className="send-text">Send</span>
                                <Send size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default CustomPlan;

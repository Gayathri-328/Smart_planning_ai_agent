import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./AcademicPlanning.css";
import {
  Brain,
  GraduationCap,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Target,
  CheckCircle2,
  Sparkles,
  Plus,
  Trash2,
  Timer,
} from "lucide-react";
import { Link } from "react-router-dom";

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const AcademicPlan = () => {
  const [step, setStep] = useState(1);
  const [subjects, setSubjects] = useState([]);
  const [newSubject, setNewSubject] = useState({ name: '', chapters: 10 });
  const [semesterEnd, setSemesterEnd] = useState("");
  const [dailyStudyHours, setDailyStudyHours] = useState(4);
  const [generatedPlan, setGeneratedPlan] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('timetable');

  const addSubject = () => {
    if (!newSubject.name.trim()) return;
    setSubjects([
      ...subjects,
      { 
        ...newSubject, 
        id: crypto ? crypto.randomUUID() : Date.now().toString(),
        hoursPerWeek: 5 // Default internal value for planning
      },
    ]);
    setNewSubject({ name: '', chapters: 10 });
  };

  const removeSubject = (id) => {
    setSubjects(subjects.filter((s) => s.id !== id));
  };

  const generatePlan = async () => {
    setIsGenerating(true);

    // Simulate AI generation
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const timetable = [];
    const timeSlots = ['9:00 AM', '11:00 AM', '2:00 PM', '4:00 PM', '7:00 PM'];

    subjects.forEach((subject, idx) => {
      const slotsNeeded = Math.ceil(subject.hoursPerWeek / 2);
      for (let i = 0; i < slotsNeeded; i++) {
        timetable.push({
          day: DAYS[(idx + i) % 7],
          subject: subject.name,
          time: timeSlots[(idx + i) % timeSlots.length],
          duration: '2 hours',
        });
      }
    });

    const examSchedule = subjects.map((subject, idx) => {
      const daysLeft = 30 + idx * 3;
      return {
        subject: subject.name,
        date: new Date(Date.now() + daysLeft * 24 * 60 * 60 * 1000).toLocaleDateString(),
        daysLeft,
      };
    });

    const revisionPlan = [
      { week: 1, subjects: subjects.slice(0, 2).map(s => s.name), focus: 'Core concepts and fundamentals' },
      { week: 2, subjects: subjects.slice(2, 4).map(s => s.name), focus: 'Practice problems and applications' },
      { week: 3, subjects: subjects.map(s => s.name), focus: 'Mock tests and previous papers' },
      { week: 4, subjects: subjects.map(s => s.name), focus: 'Final revision and weak areas' },
    ];

    const tips = [
      "Start each day with the most challenging subject when your mind is fresh",
      "Use the Pomodoro technique: 25 min study, 5 min break",
      "Review notes within 24 hours of learning for better retention",
      "Practice previous year questions for at least 30% of your study time",
      "Take a full day off every week to prevent burnout",
    ];

    const newPlan = {
      id: Date.now().toString(),
      type: 'academic',
      createdAt: new Date().toISOString(),
      timetable,
      examSchedule,
      revisionPlan,
      tips,
      summary: {
        subjectsCount: subjects.length,
        totalHours: totalHoursPerWeek,
        dailyHours: dailyStudyHours,
        examDate: semesterEnd
      }
    };

    setGeneratedPlan(newPlan);

    // Save to Backend
    const token = localStorage.getItem("token");
    if (token) {
      await fetch("http://localhost:5000/api/plans", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          type: 'academic',
          title: 'Academic Schedule',
          data: newPlan
        })
      });
    }

    setIsGenerating(false);
    setStep(3);
  };

  const totalHoursPerWeek = subjects.reduce((sum, s) => sum + (s.hoursPerWeek || 0), 0);
  const progress = (step / 3) * 100;

  return (
    <div className="academic-root">
      <div className="academic-bg-overlay"></div>
      {/* Header */}
      <header className="academic-header">
        <div className="container">
          <div className="header-inner">
            <div className="header-left">
              <Link to="/dashboard" className="back-link">
                <button className="btn btn-ghost btn-icon">
                  <ArrowLeft />
                </button>
              </Link>
              <div className="brand">
                <div className="brand-icon"><Brain /></div>
                <span className="brand-title">SmartPlan AI</span>
              </div>
            </div>
            <div className="header-right">
              <GraduationCap />
              <span className="ml-2">Academic Planner</span>
            </div>
          </div>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="container px">
        <div className="progress">
          <div className="progress-bar" style={{ width: progress + '%' }} />
        </div>
        <div className="progress-steps">
          <span className={step >= 1 ? 'active-step' : ''}>Subjects</span>
          <span className={step >= 2 ? 'active-step' : ''}>Schedule</span>
          <span className={step >= 3 ? 'active-step' : ''}>Your Plan</span>
        </div>
      </div>

      {/* Main Content */}
      <main className="container content">
        <AnimatePresence mode="wait">
          {/* Step 1: Add Subjects */}
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
              <div className="center text">
                <div className="icon-circle"><BookOpen /></div>
                <h1 className="title">Add Your Subjects</h1>
                <p className="muted">Enter the subjects you need to study this semester</p>
              </div>

              <div className="card">
                <div className="grid-subject-input">
                  <input 
                    placeholder="Subject name" 
                    value={newSubject.name} 
                    onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })} 
                    className="input" 
                  />
                  <input 
                    type="number" 
                    placeholder="Chapters" 
                    value={newSubject.chapters || ""} 
                    onChange={(e) => setNewSubject({ ...newSubject, chapters: parseInt(e.target.value) || "" })} 
                    className="input small" 
                  />
                  <button onClick={addSubject} disabled={!newSubject.name.trim()} className="btn btn-primary">
                    <Plus className="icon-sm" /> Add Subject
                  </button>
                </div>
              </div>

              <div className="list-wrapper">
                {subjects.length === 0 ? (
                  <div className="empty">
                    <BookOpen className="empty-icon" />
                    <p>No subjects added yet</p>
                    <p className="muted small">Add at least one subject to continue</p>
                  </div>
                ) : (
                  subjects.map((subject) => (
                    <motion.div key={subject.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="subject-row">
                      <div className="subject-left">
                        <div className="subject-icon"><BookOpen /></div>
                        <div>
                          <h4 className="subject-title">{subject.name}</h4>
                          <p className="muted small">{subject.chapters} chapters total</p>
                        </div>
                      </div>
                      <button className="btn btn-ghost btn-icon text-destructive" onClick={() => removeSubject(subject.id)}>
                        <Trash2 />
                      </button>
                    </motion.div>
                  ))
                )}
              </div>


              <div className="actions-right">
                <button className="btn btn-academic btn-lg" onClick={() => setStep(2)} disabled={subjects.length === 0}>Continue <ArrowRight className="ml-2" /></button>
              </div>
            </motion.div>
          )}

          {/* Step 2: Schedule Settings */}
          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
              <div className="center text">
                <div className="icon-circle"><Calendar /></div>
                <h1 className="title">Schedule Settings</h1>
                <p className="muted">Configure your study schedule preferences</p>
              </div>

              <div className="stack">
                <div className="card">
                  <label className="label"><Calendar className="icon-xs" /> Semester End / Exam Date</label>
                  <input type="date" value={semesterEnd} onChange={(e) => setSemesterEnd(e.target.value)} className="input" />
                </div>

                <div className="card">
                  <label className="label"><Clock className="icon-xs" /> Daily Study Hours</label>
                  <div className="btn-group">
                    {[2, 3, 4, 5, 6, 8].map((hours) => (
                      <button key={hours} className={dailyStudyHours === hours ? 'btn btn-academic btn-sm' : 'btn btn-outline btn-sm'} onClick={() => setDailyStudyHours(hours)}>{hours} hours</button>
                    ))}
                  </div>
                </div>

                <div className="card summary-card">
                  <h4>Plan Summary</h4>
                  <ul className="muted small">
                    <li>• {subjects.length} subjects to cover</li>
                    <li>• {totalHoursPerWeek} hours per week total</li>
                    <li>• {dailyStudyHours} hours of daily study</li>
                    {semesterEnd && (<li>• Exam date: {new Date(semesterEnd).toLocaleDateString()}</li>)}
                  </ul>
                </div>
              </div>

              <div className="actions-space">
                <button className="btn btn-outline" onClick={() => setStep(1)}><ArrowLeft className="mr-2" /> Back</button>
                <button className="btn btn-academic btn-lg" onClick={generatePlan} disabled={isGenerating}>{isGenerating ? 'Generating...' : 'Generate My Plan'}</button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Generated Plan */}
          {step === 3 && generatedPlan && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
              <div className="center text">
                <div className="icon-circle success"><CheckCircle2 /></div>
                <h1 className="title">Your Academic Plan</h1>
                <p className="muted">AI-optimized schedule for maximum efficiency</p>
              </div>

              <div className="grid-3">
                {generatedPlan.examSchedule.slice(0, 3).map((exam, idx) => (
                  <motion.div key={idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }} className="card">
                    <div className="exam-item">
                      <div className="exam-icon"><Timer /></div>
                      <div>
                        <p className="muted small">{exam.subject}</p>
                        <p className="big strong">{exam.daysLeft} days</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="tabs">
                <div className="btn-group">
                  <button className={activeTab === 'timetable' ? 'btn btn-academic btn-sm' : 'btn btn-outline btn-sm'} onClick={() => setActiveTab('timetable')}><Calendar className="icon-xs" /> Weekly Timetable</button>
                  <button className={activeTab === 'exams' ? 'btn btn-academic btn-sm' : 'btn btn-outline btn-sm'} onClick={() => setActiveTab('exams')}><Target className="icon-xs" /> Exam Schedule</button>
                  <button className={activeTab === 'revision' ? 'btn btn-academic btn-sm' : 'btn btn-outline btn-sm'} onClick={() => setActiveTab('revision')}><BookOpen className="icon-xs" /> Revision Plan</button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {activeTab === 'timetable' && (
                  <motion.div key="timetable" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="grid-2">
                    {generatedPlan.timetable.map((slot, idx) => (
                      <div key={idx} className="card">
                        <div className="flex-between">
                          <div>
                            <p className="muted small strong">{slot.day}</p>
                            <h4 className="font-semibold">{slot.subject}</h4>
                          </div>
                          <div className="text-right">
                            <p className="small strong">{slot.time}</p>
                            <p className="muted small">{slot.duration}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}

                {activeTab === 'exams' && (
                  <motion.div key="exams" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="stack">
                    {generatedPlan.examSchedule.map((exam, idx) => (
                      <div key={idx} className="card exam-row">
                        <div className="exam-left">
                          <div className={exam.daysLeft <= 7 ? 'badge badge-destructive' : exam.daysLeft <= 14 ? 'badge badge-warning' : 'badge badge-academic'}>
                            <Timer />
                          </div>
                          <div>
                            <h4 className="font-medium">{exam.subject}</h4>
                            <p className="muted small">{exam.date}</p>
                          </div>
                        </div>
                        <div className={exam.daysLeft <= 7 ? 'pill destructive' : exam.daysLeft <= 14 ? 'pill warning' : 'pill academic'}>{exam.daysLeft} days left</div>
                      </div>
                    ))}
                  </motion.div>
                )}

                {activeTab === 'revision' && (
                  <motion.div key="revision" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="stack">
                    {generatedPlan.revisionPlan.map((week, idx) => (
                      <div key={idx} className="card">
                        <div className="flex-start">
                          <div className="week-badge">{week.week}</div>
                          <div>
                            <h4 className="font-medium">Week {week.week}</h4>
                            <p className="muted small mb-2">{week.focus}</p>
                            <div className="chip-row">
                              {week.subjects.map((subject, sIdx) => (
                                <span key={sIdx} className="chip">{subject}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="tips card mt-6">
                <h3 className="font-semibold">💡 Study Tips</h3>
                <ul className="tips-list">
                  {generatedPlan.tips.map((tip, idx) => (
                    <li key={idx} className="tip-item"><CheckCircle2 className="icon-xs mr-2" />{tip}</li>
                  ))}
                </ul>
              </div>

              <div className="actions-space mt-6">
                <button className="btn btn-outline" onClick={() => { setStep(1); setGeneratedPlan(null); }}><ArrowLeft className="mr-2" /> Start Over</button>
                <Link to="/reminders"><button className="btn btn-academic">Set Study Reminders <ArrowRight className="ml-2" /></button></Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default AcademicPlan;

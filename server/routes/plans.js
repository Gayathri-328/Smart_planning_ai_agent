const express = require('express');
const router = express.Router();
const Plan = require('../models/Plan');
const auth = require('../middleware/auth');
const axios = require('axios');

// @route   POST api/plans/estimate
// @desc    Get AI based travel estimations
// @access  Private
router.post('/estimate', auth, async (req, res) => {
    const { fromCity, toCity, travelMode, days, budgetType, travelDate, returnDate } = req.body;

    try {
        const OPENAI_KEY = process.env.OPENAI_API_KEY?.trim();
        
        // Check if API key is not configured (placeholder or missing)
        const isKeyNotConfigured = !OPENAI_KEY || OPENAI_KEY.includes('YOUR_NEW_OPENAI_KEY') || OPENAI_KEY.startsWith('sk-proj-YOUR');
        
        let planData;

        if (isKeyNotConfigured) {
            console.warn("⚠️  OpenAI API key not configured. Using demo response.");
            
            // Generate realistic demo data based on inputs
            const ticketCostMap = {
                train: { budget: 1200, luxury: 1800 },
                bus: { budget: 600, luxury: 900 },
                flight: { budget: 4500, luxury: 7000 }
            };
            
            const accommodationMap = {
                budget: 900,
                luxury: 3500
            };
            
            const ticketCost = ticketCostMap[travelMode]?.[budgetType] || 1500;
            const mealCost = budgetType === 'budget' ? 500 : 1400;
            const dailyActivityCost = budgetType === 'budget' ? 800 : 2000;
            const localTransport = 300;
            
            const totalBudget = Math.round(
                (ticketCost * 2) + 
                (accommodationMap[budgetType] * days) + 
                (mealCost * days) + 
                (localTransport * days) + 
                (dailyActivityCost * days) +
                ((ticketCost * 2 + accommodationMap[budgetType] * days + mealCost * days + localTransport * days + dailyActivityCost * days) * 0.15)
            );

            const itinerary = [];
            const activities = {
                'Tirupati': ['Temple Darshan at Sri Venkateswara Temple', 'Chandragiri Fort visit and heritage tour', 'Sri Padmavati Temple exploration', 'Local market shopping and street food'],
                'Cochin': ['Kochi backwaters cruise', 'Fort Kochi historical walk', 'Chinese fishing nets experience', 'Spice market tour'],
                'Goa': ['Baga Beach and water sports', 'Old Goa churches and history', 'Spice plantations tour', 'Night market visit'],
                'Jaipur': ['City Palace and Jantar Mantar', 'Hawa Mahal photography tour', 'Local bazaar exploration', 'Albert Hall Museum'],
                'Delhi': ['Red Fort and Chandni Chowk', 'India Gate and Raj Path walk', 'Old Delhi street food tour', 'National Museum visit']
            };
            
            const cityActivities = activities[toCity] || ['Explore local attractions', 'Visit popular landmarks', 'Experience local culture', 'Shopping and dining'];
            
            for (let i = 0; i < days; i++) {
                const activity = cityActivities[i % cityActivities.length];
                itinerary.push({
                    day: i + 1,
                    plan: `Day ${i + 1}: ${activity}. Spend time exploring ${toCity} and enjoy local cuisine.`
                });
            }

            planData = {
                ticketCost,
                totalBudget,
                returnTimings: [
                    `Morning: 08:00 AM - Early departure ${travelMode} from ${toCity} to ${fromCity}`,
                    `Afternoon: 02:00 PM - Standard departure ${travelMode} from ${toCity} to ${fromCity}`,
                    `Evening: 06:00 PM - Evening departure ${travelMode} from ${toCity} to ${fromCity}`
                ],
                itinerary,
                demo: true
            };
        } else {
            // Use real OpenAI API if key is configured
            console.log("🔑 Using real OpenAI API for tour planning");
            
            try {
                const simplifiedPrompt = `Create a travel plan in JSON format for a ${days}-day trip from ${fromCity} to ${toCity} by ${travelMode} with ${budgetType} budget.

Return ONLY valid JSON (no markdown):
{
  "ticketCost": ${budgetType === 'budget' ? (travelMode === 'flight' ? 4500 : travelMode === 'bus' ? 600 : 1200) : (travelMode === 'flight' ? 7000 : travelMode === 'bus' ? 900 : 1800)},
  "totalBudget": ${budgetType === 'budget' ? (8000 + days * 2000) : (25000 + days * 5000)},
  "returnTimings": ["Morning: 08:00 AM", "Afternoon: 02:00 PM", "Evening: 06:00 PM"],
  "itinerary": [${Array.from({length: days}, (_, i) => `{"day":${i+1},"plan":"Day ${i+1}: Explore ${toCity} attractions and local experiences."}`).join(",")}]
}`;

                console.log("📤 Sending request to OpenAI...");
                const response = await axios.post("https://api.openai.com/v1/chat/completions", {
                    model: "gpt-4o-mini",
                    messages: [{ 
                        role: "user", 
                        content: simplifiedPrompt 
                    }],
                    temperature: 0.3,
                    max_tokens: 500
                }, {
                    headers: { 
                        "Authorization": `Bearer ${OPENAI_KEY}`,
                        "Content-Type": "application/json"
                    }
                });

                console.log("✅ OpenAI Response received");
                const responseText = response.data.choices[0].message.content.trim();
                console.log("📝 Response content:", responseText.substring(0, 100));
                
                // Extract JSON if it contains markdown code blocks
                let jsonStr = responseText;
                if (responseText.includes('```json')) {
                    jsonStr = responseText.split('```json')[1].split('```')[0].trim();
                } else if (responseText.includes('```')) {
                    jsonStr = responseText.split('```')[1].split('```')[0].trim();
                }

                planData = JSON.parse(jsonStr);
                console.log("✅ JSON parsed successfully");

                // Validate and ensure correct data types
                planData.ticketCost = Math.round(Number(planData.ticketCost) || 1500);
                planData.totalBudget = Math.round(Number(planData.totalBudget) || 5000);
                
                // Ensure returnTimings is an array
                if (!Array.isArray(planData.returnTimings)) {
                    planData.returnTimings = [
                        `Morning: 08:00 AM from ${toCity}`,
                        `Afternoon: 02:00 PM from ${toCity}`,
                        `Evening: 06:00 PM from ${toCity}`
                    ];
                }
                
                // Ensure itinerary has exactly ${days} entries
                if (!Array.isArray(planData.itinerary)) {
                    planData.itinerary = [];
                }
                
                // Fill missing days
                while (planData.itinerary.length < days) {
                    planData.itinerary.push({ 
                        day: planData.itinerary.length + 1, 
                        plan: `Day ${planData.itinerary.length + 1}: Explore ${toCity}` 
                    });
                }
                
                // Remove extra days if any
                planData.itinerary = planData.itinerary.slice(0, days);
                
            } catch (openaiErr) {
                console.error("❌ OpenAI API Error:", {
                    status: openaiErr.response?.status,
                    statusText: openaiErr.response?.statusText,
                    error: openaiErr.response?.data?.error,
                    message: openaiErr.message
                });
                
                // Fallback to demo data if OpenAI fails
                console.warn("⚠️  Falling back to demo data due to OpenAI error");
                
                const ticketCostMap = {
                    train: { budget: 1200, luxury: 1800 },
                    bus: { budget: 600, luxury: 900 },
                    flight: { budget: 4500, luxury: 7000 }
                };
                
                const accommodationMap = { budget: 900, luxury: 3500 };
                const ticketCost = ticketCostMap[travelMode]?.[budgetType] || 1500;
                const mealCost = budgetType === 'budget' ? 500 : 1400;
                const dailyActivityCost = budgetType === 'budget' ? 800 : 2000;
                const localTransport = 300;
                
                const totalBudget = Math.round(
                    (ticketCost * 2) + 
                    (accommodationMap[budgetType] * days) + 
                    (mealCost * days) + 
                    (localTransport * days) + 
                    (dailyActivityCost * days) +
                    ((ticketCost * 2 + accommodationMap[budgetType] * days + mealCost * days + localTransport * days + dailyActivityCost * days) * 0.15)
                );

                const itinerary = [];
                const activities = {
                    'Tirupati': ['Temple Darshan at Sri Venkateswara Temple', 'Chandragiri Fort visit and heritage tour', 'Sri Padmavati Temple exploration', 'Local market shopping and street food'],
                    'Cochin': ['Kochi backwaters cruise', 'Fort Kochi historical walk', 'Chinese fishing nets experience', 'Spice market tour'],
                    'Goa': ['Baga Beach and water sports', 'Old Goa churches and history', 'Spice plantations tour', 'Night market visit'],
                    'Jaipur': ['City Palace and Jantar Mantar', 'Hawa Mahal photography tour', 'Local bazaar exploration', 'Albert Hall Museum'],
                    'Delhi': ['Red Fort and Chandni Chowk', 'India Gate and Raj Path walk', 'Old Delhi street food tour', 'National Museum visit']
                };
                
                const cityActivities = activities[toCity] || ['Explore local attractions', 'Visit popular landmarks', 'Experience local culture', 'Shopping and dining'];
                
                for (let i = 0; i < days; i++) {
                    itinerary.push({
                        day: i + 1,
                        plan: `Day ${i + 1}: ${cityActivities[i % cityActivities.length]}. Spend time exploring ${toCity} and enjoy local cuisine.`
                    });
                }

                planData = {
                    ticketCost,
                    totalBudget,
                    returnTimings: [
                        `Morning: 08:00 AM - Early departure ${travelMode} from ${toCity} to ${fromCity}`,
                        `Afternoon: 02:00 PM - Standard departure ${travelMode} from ${toCity} to ${fromCity}`,
                        `Evening: 06:00 PM - Evening departure ${travelMode} from ${toCity} to ${fromCity}`
                    ],
                    itinerary,
                    fallback: true
                };
            }
        }

        res.json(planData);
    } catch (err) {
        console.error("❌ Critical Error in travel estimation:", err.message);
        
        // Return a fallback response
        const days = parseInt(req.body.days) || 3;
        const toCity = req.body.toCity || "Destination";
        const fromCity = req.body.fromCity || "Origin";
        const travelMode = req.body.travelMode || "train";
        const budgetType = req.body.budgetType || "budget";

        const ticketCostMap = {
            train: { budget: 1200, luxury: 1800 },
            bus: { budget: 600, luxury: 900 },
            flight: { budget: 4500, luxury: 7000 }
        };
        
        const accommodationMap = { budget: 900, luxury: 3500 };
        const ticketCost = ticketCostMap[travelMode]?.[budgetType] || 1500;
        const totalBudget = Math.round(ticketCost * 2 + (accommodationMap[budgetType] * days * 1.5) + (1000 * days));

        const itinerary = [];
        for (let i = 0; i < days; i++) {
            itinerary.push({
                day: i + 1,
                plan: `Day ${i + 1}: Explore and enjoy local attractions in ${toCity}.`
            });
        }

        res.status(200).json({
            ticketCost,
            totalBudget,
            returnTimings: [
                `Morning: 08:00 AM from ${toCity} to ${fromCity}`,
                `Afternoon: 02:00 PM from ${toCity} to ${fromCity}`,
                `Evening: 06:00 PM from ${toCity} to ${fromCity}`
            ],
            itinerary,
            error_recovery: true,
            message: "Generated with fallback data due to temporary service issue"
        });
    }
});

// @route   POST api/plans/generate
// @desc    Generate personalized plan with AI
// @access  Private
router.post('/generate', auth, async (req, res) => {
    const { goal, duration, details, step, answers } = req.body;

    try {
        const OPENAI_KEY = process.env.OPENAI_API_KEY?.trim();
        const isKeyNotConfigured = !OPENAI_KEY || OPENAI_KEY.includes('YOUR') || OPENAI_KEY.startsWith('sk-proj-YOUR');

        // Step 1: Analyze goal and determine type
        if (step === 1) {
            // Generate follow-up questions based on goal keywords
            const generateFollowUpQuestions = (goalText) => {
                const lowerGoal = goalText.toLowerCase();
                
                if (lowerGoal.includes('fitness') || lowerGoal.includes('weight') || lowerGoal.includes('exercise') || lowerGoal.includes('gym')) {
                    return {
                        planType: 'fitness',
                        followUpQuestions: [
                            'What is your current fitness level? (beginner/intermediate/advanced)',
                            'How many days per week can you dedicate to fitness?',
                            'Do you prefer home workouts, gym, or outdoor activities?'
                        ]
                    };
                } else if (lowerGoal.includes('study') || lowerGoal.includes('exam') || lowerGoal.includes('learn') || lowerGoal.includes('course')) {
                    return {
                        planType: 'study',
                        followUpQuestions: [
                            'What is your current level of knowledge in this subject?',
                            'How many hours per day can you dedicate to studying?',
                            'Are you preparing for a specific exam or certification?'
                        ]
                    };
                } else if (lowerGoal.includes('career') || lowerGoal.includes('job') || lowerGoal.includes('interview') || lowerGoal.includes('promotion')) {
                    return {
                        planType: 'career',
                        followUpQuestions: [
                            'How many years of experience do you have in your field?',
                            'What specific role or position are you targeting?',
                            'What are your biggest challenges for this career goal?'
                        ]
                    };
                } else if (lowerGoal.includes('travel') || lowerGoal.includes('trip') || lowerGoal.includes('tour') || lowerGoal.includes('vacation')) {
                    return {
                        planType: 'travel',
                        followUpQuestions: [
                            'What is your preferred budget range for this trip?',
                            'What type of travel experience do you prefer? (adventure/relaxation/cultural)',
                            'Are there any specific activities or destinations you must visit?'
                        ]
                    };
                } else if (lowerGoal.includes('skill') || lowerGoal.includes('programming') || lowerGoal.includes('design') || lowerGoal.includes('development')) {
                    return {
                        planType: 'skilldev',
                        followUpQuestions: [
                            'What is your current skill level in this area?',
                            'How many hours per week can you practice?',
                            'Do you have any projects in mind to apply this skill?'
                        ]
                    };
                } else {
                    return {
                        planType: 'general',
                        followUpQuestions: [
                            'Can you provide more details about your current situation?',
                            'What are your main constraints or limitations?',
                            'What would success look like for you?'
                        ]
                    };
                }
            };

            const analysis = generateFollowUpQuestions(goal);
            
            if (isKeyNotConfigured) {
                console.warn("⚠️  OpenAI API key not configured. Using demo mode for goal analysis.");
            }

            return res.json({
                step: 2,
                planType: analysis.planType,
                category: analysis.planType,
                followUpQuestions: analysis.followUpQuestions
            });
        }

        // Step 2: Generate personalized plan based on collected information
        if (step === 2) {
            let plan;

            // Function to generate intelligent plan based on requirements
            const generateIntelligentPlan = (goalText, durationText, userAnswers, planType) => {
                const answersStr = JSON.stringify(userAnswers).toLowerCase();
                
                // Parse duration to get number of weeks
                const durationMap = {
                    '3 days': 0.5, '1 week': 1, '2 weeks': 2, '3 weeks': 3,
                    '1 month': 4, '2 months': 8, '3 months': 12, '6 months': 24, '1 year': 52
                };
                const weeks = durationMap[durationText] || 4;
                
                // Determine plan type from content
                let detectedType = planType?.toLowerCase() || 'general';
                
                // Generate plan phases based on duration
                const generatePhases = () => {
                    const phases = [];
                    
                    if (weeks <= 1) {
                        phases.push('Intensive Learning & Setup');
                        if (weeks > 0.5) phases.push('Implementation & Practice');
                    } else if (weeks <= 4) {
                        phases.push('Foundation & Setup');
                        if (weeks > 1) phases.push('Building Skills');
                        if (weeks > 2) phases.push('Mastery & Refinement');
                    } else {
                        phases.push('Phase 1: Foundation');
                        phases.push('Phase 2: Development');
                        phases.push('Phase 3: Mastery');
                        if (weeks > 8) phases.push('Phase 4: Advanced Level');
                    }
                    
                    return phases;
                };
                
                // Generate specific tasks based on goal type and answers
                const generateTasks = (phase, phaseIndex, totalPhases) => {
                    const tasks = [];
                    const progressPercent = Math.round((phaseIndex / totalPhases) * 100);
                    
                    if (detectedType === 'fitness') {
                        const frequency = answersStr.includes('6') ? '6 days' : answersStr.includes('5') ? '5 days' : '4 days';
                        const workoutType = answersStr.includes('home') ? 'home' : answersStr.includes('gym') ? 'gym' : 'mixed';
                        
                        if (phaseIndex === 0) {
                            tasks.push({ task: 'Body composition assessment', duration: '30 mins', description: 'Measure weight, body measurements, and take photos for baseline tracking' });
                            tasks.push({ task: 'Fitness routine setup', duration: '1 hour', description: `Set up ${workoutType} workout space with necessary equipment` });
                            tasks.push({ task: 'Nutrition plan', duration: '45 mins', description: 'Create a meal plan aligned with your fitness goals' });
                            tasks.push({ task: `Start ${frequency} routine`, duration: '45 mins - 1.5 hours', description: 'Begin with foundational exercises' });
                        } else if (phaseIndex === 1) {
                            tasks.push({ task: 'Increase intensity', duration: '1-2 hours', description: 'Progress to intermediate exercises with increased weight/reps' });
                            tasks.push({ task: 'Track macros', duration: '30 mins', description: 'Monitor calories and macronutrients daily' });
                            tasks.push({ task: 'Weekly measurements', duration: '15 mins', description: 'Record progress metrics weekly' });
                        } else {
                            tasks.push({ task: 'Advanced training', duration: '1.5-2 hours', description: 'Implement advanced techniques and periodization' });
                            tasks.push({ task: 'Performance testing', duration: '1 hour', description: 'Test strength, endurance, and body composition' });
                        }
                    } else if (detectedType === 'study') {
                        const hoursPerDay = answersStr.includes('2') ? '2 hours' : answersStr.includes('3') ? '3 hours' : answersStr.includes('4') ? '4+ hours' : '1-2 hours';
                        const examInfo = answersStr.includes('jee') ? 'JEE' : answersStr.includes('gre') ? 'GRE' : answersStr.includes('gate') ? 'GATE' : 'your exam';
                        
                        if (phaseIndex === 0) {
                            tasks.push({ task: 'Syllabus analysis', duration: '1 hour', description: `Understand complete ${examInfo} syllabus and create chapters list` });
                            tasks.push({ task: 'Resource gathering', duration: '45 mins', description: 'Collect best study materials, books, and online resources' });
                            tasks.push({ task: 'Study schedule', duration: '1 hour', description: `Create daily schedule with ${hoursPerDay} dedicated study time` });
                            tasks.push({ task: 'Begin theory', duration: hoursPerDay, description: 'Start with first chapters/topics' });
                        } else if (phaseIndex === 1) {
                            tasks.push({ task: 'Active practice', duration: hoursPerDay, description: 'Solve practice problems and sample questions' });
                            tasks.push({ task: 'Weak area focus', duration: '1 hour', description: 'Identify and target weak topics' });
                            tasks.push({ task: 'Mock tests', duration: '2-3 hours', description: 'Take practice tests weekly' });
                        } else {
                            tasks.push({ task: 'Revision & practice', duration: hoursPerDay, description: 'Revise all topics through problems' });
                            tasks.push({ task: 'Mock exam series', duration: '2-3 hours', description: 'Take full-length mock tests' });
                            tasks.push({ task: 'Doubt clearing', duration: '45 mins', description: 'Resolve remaining doubts and concept clarifications' });
                        }
                    } else if (detectedType === 'career') {
                        const experience = answersStr.includes('5') ? 'senior' : answersStr.includes('3') ? 'mid-level' : 'entry-level';
                        const role = answersStr.includes('manager') ? 'manager' : answersStr.includes('lead') ? 'lead' : 'senior developer';
                        
                        if (phaseIndex === 0) {
                            tasks.push({ task: 'Career assessment', duration: '1 hour', description: 'Evaluate current skills and identify gaps for target role' });
                            tasks.push({ task: 'Resume update', duration: '1.5 hours', description: `Tailor resume for ${role} position` });
                            tasks.push({ task: 'Skill development plan', duration: '1 hour', description: 'Create learning roadmap for required skills' });
                            tasks.push({ task: 'Network building', duration: '1 hour', description: 'Connect with professionals in target role' });
                        } else if (phaseIndex === 1) {
                            tasks.push({ task: 'Skill building', duration: '2 hours', description: 'Learn and practice in-demand skills' });
                            tasks.push({ task: 'Interview prep', duration: '1.5 hours', description: 'Practice technical and behavioral interviews' });
                            tasks.push({ task: 'Portfolio projects', duration: '2-3 hours', description: 'Build projects showcasing your expertise' });
                        } else {
                            tasks.push({ task: 'Active job search', duration: '1-2 hours', description: 'Apply to relevant positions and follow up' });
                            tasks.push({ task: 'Interview cycle', duration: 'variable', description: 'Go through company interviews and negotiations' });
                            tasks.push({ task: 'Transition planning', duration: '1 hour', description: 'Plan smooth transition to new role' });
                        }
                    } else {
                        // Generic task generation
                        if (phaseIndex === 0) {
                            tasks.push({ task: 'Understand goal deeply', duration: '1 hour', description: 'Break down goal into specific, measurable components' });
                            tasks.push({ task: 'Gather resources', duration: '1 hour', description: 'Collect tools, information, and support needed' });
                            tasks.push({ task: 'Create action plan', duration: '1 hour', description: 'Define daily/weekly actions to take' });
                            tasks.push({ task: 'Daily execution', duration: '1-2 hours', description: 'Begin implementing your plan' });
                        } else if (phaseIndex === 1) {
                            tasks.push({ task: 'Consistent execution', duration: '1-2 hours', description: 'Maintain momentum and daily progress' });
                            tasks.push({ task: 'Track progress', duration: '30 mins', description: 'Document achievements and learnings' });
                            tasks.push({ task: 'Adjust strategy', duration: '45 mins', description: 'Refine approach based on results' });
                        } else {
                            tasks.push({ task: 'Accelerate progress', duration: '2 hours', description: 'Push harder towards final goal' });
                            tasks.push({ task: 'Final push', duration: '1-2 hours', description: 'Maximize effort in final phase' });
                            tasks.push({ task: 'Measure results', duration: '1 hour', description: 'Evaluate if goal has been achieved' });
                        }
                    }
                    
                    return tasks;
                };
                
                const phases = generatePhases();
                const planArray = phases.map((phase, index) => ({
                    phase: phase,
                    focus: index === 0 ? 'Foundation & Getting Started' : index === phases.length - 1 ? 'Mastery & Excellence' : 'Building Skills & Momentum',
                    tasks: generateTasks(phase, index, phases.length)
                }));
                
                // Generate resources based on type
                const generateResources = () => {
                    const baseResources = [];
                    
                    if (detectedType === 'fitness') {
                        baseResources.push('Gym membership or home workout equipment', 'Fitness tracking app (MyFitnessPal, Strong)', 'Nutrition guide', 'Workout videos (YouTube, Fitness apps)');
                    } else if (detectedType === 'study') {
                        baseResources.push('Study materials and textbooks', 'Online learning platforms (Udemy, Coursera)', 'Practice question banks', 'Mock test series', 'Study group or peer mentors');
                    } else if (detectedType === 'career') {
                        baseResources.push('LinkedIn and professional networks', 'Online learning platforms', 'Interview prep resources', 'Coding/technical platforms', 'Mentorship connections');
                    } else {
                        baseResources.push('Online resources', 'Books and guides', 'Community support', 'Tracking tools');
                    }
                    
                    return baseResources;
                };
                
                return {
                    goalSummary: `${goal} in ${durationText}`,
                    planApproach: `This personalized plan is designed specifically for your requirements and timeline. It breaks down your goal into actionable phases with concrete daily tasks to keep you on track.`,
                    keyMilestones: phases,
                    plan: planArray,
                    resources: generateResources(),
                    successMetrics: [
                        'Consistent daily progress following the plan',
                        'Completion of phase milestones on schedule',
                        'Measurable improvements in key areas',
                        'Achieving the main goal by end of timeline'
                    ],
                    tips: [
                        'Consistency matters more than perfection - do something every day',
                        'Track your daily progress to stay motivated',
                        'Adjust the plan if circumstances change',
                        'Celebrate small milestones along the way',
                        'Get support from friends or online communities'
                    ]
                };
            };

            // Generate plan - prioritize ChatGPT-like intelligent generation
            if (isKeyNotConfigured) {
                console.warn("⚠️  Using intelligent requirement-based plan generation");
                plan = generateIntelligentPlan(goal, duration, answers, details?.planType);
            } else {
                const GEMINI_KEY = process.env.GEMINI_API_KEY?.trim();
                if (GEMINI_KEY && !GEMINI_KEY.includes('YOUR')) {
                    console.log("🔑 Using Gemini API for backend plan generation");
                    try {
                        const planPrompt = `Create a ${details?.planType || 'custom'} plan for: ${goal} (${duration}). Requirements: ${JSON.stringify(answers)}. Return JSON only.`;
                        const response = await axios.post(`https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`, {
                            contents: [{ parts: [{ text: planPrompt + "\nStructure: goalSummary, planApproach, keyMilestones[], plan[{phase, focus, tasks[{task, duration, description}]}], resources[], successMetrics[], tips[]" }] }]
                        });
                        let planText = response.data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "{}";
                        if (planText.includes("```json")) planText = planText.split("```json")[1].split("```")[0].trim();
                        else if (planText.includes("```")) planText = planText.split("```")[1].split("```")[0].trim();
                        plan = JSON.parse(planText);
                    } catch (e) {
                        console.error("❌ Gemini Error:", e.message);
                        plan = generateIntelligentPlan(goal, duration, answers, details?.planType);
                    }
                } else {
                    plan = generateIntelligentPlan(goal, duration, answers, details?.planType);
                }
            }
            
            // Save plan to database
            try {
                const newPlan = new Plan({
                    userId: req.user.userId,
                    type: details?.planType || 'custom',
                    title: goal,
                    data: {
                        goal,
                        duration,
                        answers,
                        ...plan
                    }
                });
                
                await newPlan.save();
            } catch (dbErr) {
                console.error('DB save error:', dbErr);
            }
            
            return res.json({
                step: 3,
                success: true,
                plan: plan
            });
        }

    } catch (err) {
        console.error("Plan generation error:", err.message);
        res.status(500).json({ 
            error: 'Failed to generate plan',
            details: err.message 
        });
    }
});

// @route   GET api/plans
// @desc    Get all plans for the logged-in user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const plans = await Plan.find({ userId: req.user.userId }).sort({ createdAt: -1 });
        res.json(plans);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/plans
// @desc    Create a new plan
// @access  Private
router.post('/', auth, async (req, res) => {
    const { type, title, data } = req.body;

    try {
        const newPlan = new Plan({
            userId: req.user.userId,
            type,
            title,
            data
        });

        const plan = await newPlan.save();
        res.json(plan);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/plans/:id
// @desc    Delete a plan
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const plan = await Plan.findById(req.params.id);

        if (!plan) {
            return res.status(404).json({ message: 'Plan not found' });
        }

        // Check user ownership
        if (plan.userId.toString() !== req.user.userId) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        await Plan.findByIdAndDelete(req.params.id);

        res.json({ message: 'Plan removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;

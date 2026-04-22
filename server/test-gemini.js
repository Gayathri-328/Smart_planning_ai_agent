const axios = require('axios');

async function testGeminiAPI() {
    const geminiKey = 'AIzaSyA2LN4vT9qThVI4McuvpxWWVKRT7UhFlYo'; // From .env

    // First, list available models
    try {
        const listResponse = await axios.get(`https://generativelanguage.googleapis.com/v1beta/models?key=${geminiKey}`);
        console.log('Available models:');
        listResponse.data.models.forEach(model => {
            if (model.supportedGenerationMethods && model.supportedGenerationMethods.includes('generateContent')) {
                console.log(model.name);
            }
        });
    } catch (listError) {
        console.error('Error listing models:', listError.message);
    }

    const textStr = 'Create a 3-day study plan for learning Python';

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

    try {
        const response = await axios.post(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`, {
            contents: [{
                parts: [{ text: systemPrompt + "\n\nUser Message: " + textStr }]
            }]
        }, {
            headers: { 'Content-Type': 'application/json' }
        });

        const data = response.data;
        if (data.error) {
            throw new Error(data.error.message);
        }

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
                console.log('Success: Valid JSON response');
                console.log('Plan type:', generatedPlan.type);
                console.log('Title:', generatedPlan.title);
                console.log('Duration:', generatedPlan.duration);
                console.log('Number of days:', generatedPlan.days?.length || 0);
            } catch (parseError) {
                console.error('Error: Response is not valid JSON');
                console.error('Parse error:', parseError.message);
                console.log('Raw content:', content);
            }
        } else {
            console.log('Response is text, not JSON:', content);
        }
    } catch (error) {
        console.error('API Error:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
    }
}

testGeminiAPI();
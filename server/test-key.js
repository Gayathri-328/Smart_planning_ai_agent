const axios = require('axios');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

async function testKey() {
    const key = process.env.OPENAI_API_KEY;
    console.log("Checking key starting with:", key ? key.substring(0, 7) : "NULL");
    try {
        const res = await axios.post("https://api.openai.com/v1/chat/completions", {
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: "hi" }]
        }, {
            headers: { "Authorization": `Bearer ${key}` }
        });
        console.log("SUCCESS! API responded.");
    } catch (err) {
        console.error("FAILURE:", err.response?.data?.error?.message || err.message);
    }
}

testKey();

import axios from 'axios';

async function listModels() {
    const key = 'AIzaSyA2LN4vT9qThVI4McuvpxWWVKRT7UhFlYo';
    try {
        const response = await axios.get(`https://generativelanguage.googleapis.com/v1/models?key=${key}`);
        console.log('--- V1 Models ---');
        response.data.models.forEach(m => console.log(m.name));
    } catch (e) {
        console.error('V1 Error:', e.response?.data || e.message);
    }

    try {
        const response = await axios.get(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
        console.log('\n--- V1Beta Models ---');
        response.data.models.forEach(m => console.log(m.name));
    } catch (e) {
        console.error('V1Beta Error:', e.response?.data || e.message);
    }
}

listModels();

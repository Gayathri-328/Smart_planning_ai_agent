const axios = require('axios');

async function testRegistration() {
    try {
        console.log('Testing registration...');
        const response = await axios.post('http://localhost:5000/api/auth/register', {
            fullName: 'Verification User',
            email: 'verified_user@example.com',
            password: 'Password123'
        });
        console.log('Registration Successful! ✅');
        console.log('Response:', response.data);
    } catch (err) {
        console.error('Registration Failed! ❌');
        console.error('Error:', err.response?.data || err.message);
    }
}

testRegistration();

const axios = require('axios');

async function test() {
    try {
        const captchaRes = await axios.get('http://127.0.0.1:3006/auth/captcha');
        const token = captchaRes.data.captcha_text;

        const loginRes = await axios.post('http://127.0.0.1:3006/auth/login', {
            usuario: 'admin',
            contrasena: 'admin123',
            captchaToken: token
        });

        console.log("Login success:", loginRes.data);
    } catch (err) {
        console.error("Login failed:", err.response ? err.response.data : err.message);
    }
}

test();

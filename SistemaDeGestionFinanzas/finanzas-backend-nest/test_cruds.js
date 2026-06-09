const axios = require('axios');

async function testCruds() {
    try {
        console.log("1. Authenticating...");
        const captchaRes = await axios.get('http://127.0.0.1:3006/auth/captcha');
        const token = captchaRes.data.captcha_text;

        const loginRes = await axios.post('http://127.0.0.1:3006/auth/login', {
            usuario: 'admin',
            contrasena: 'admin123',
            captchaToken: token
        });

        const jwt = loginRes.data.token;
        const headers = { Authorization: `Bearer ${jwt}` };

        console.log("2. Testing POST /categorias...");
        try {
            const catRes = await axios.post('http://127.0.0.1:3006/categorias', {
                nombre_categoria: 'TestCat ' + Date.now(),
                tipo_categoria: 'gasto'
            }, { headers });
            console.log("Categoria created:", catRes.data);
        } catch (e) {
            console.error("Categoria Error:", e.response?.data || e.message);
        }

        console.log("3. Testing POST /cuentas...");
        try {
            const cueRes = await axios.post('http://127.0.0.1:3006/cuentas', {
                nombre_cuenta: 'Test Cuenta ' + Date.now(),
                tipo_cuenta: 'ahorro',
                codigo_moneda: 'BOB',
                saldo_inicial_cuenta: 500
            }, { headers });
            console.log("Cuenta created:", cueRes.data);
        } catch (e) {
            console.error("Cuenta Error:", e.response?.data || e.message);
        }

        console.log("4. Testing POST /transacciones...");
        try {
            // first get cat and cuenta ID
            const fetchCat = await axios.get('http://127.0.0.1:3006/categorias', { headers });
            const catId = fetchCat.data[0].id_categoria;

            const fetchCue = await axios.get('http://127.0.0.1:3006/cuentas', { headers });
            const cueId = fetchCue.data[0].id_cuenta;

            const trnRes = await axios.post('http://127.0.0.1:3006/transacciones', {
                id_cuenta: Number(cueId),
                id_categoria: Number(catId),
                fecha_transaccion: '2026-03-10',
                monto_transaccion: 100,
                tipo_transaccion: 'gasto',
                descripcion_transaccion: 'Test'
            }, { headers });
            console.log("Transaccion created:", trnRes.data);
        } catch (e) {
            console.error("Transaccion Error:", e.response?.data || e.message);
        }

    } catch (err) {
        console.error("Global Error:", err.response ? err.response.data : err.message);
    }
}

testCruds();

// Script de prueba para validar todos los endpoints
// Ejecutar con: node test-endpoints.js

import axios from 'axios';

const BASE_URL = 'http://localhost:3005';
let authToken = '';
let sessionId = '';

// Colores para la consola
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function logTest(name, passed, details = '') {
    const status = passed ? '✓' : '✗';
    const color = passed ? 'green' : 'red';
    log(`${status} ${name}${details ? ': ' + details : ''}`, color);
}

async function testEndpoint(name, method, url, data = null, headers = {}) {
    try {
        const config = {
            method,
            url: `${BASE_URL}${url}`,
            headers: {
                'Content-Type': 'application/json',
                ...headers
            }
        };

        if (data) config.data = data;

        const response = await axios(config);
        logTest(name, true, `Status: ${response.status}`);
        return response.data;
    } catch (error) {
        const status = error.response?.status || 'Network Error';
        const message = error.response?.data?.mensaje || error.message;
        logTest(name, false, `Status: ${status}, Error: ${message}`);
        return null;
    }
}

async function runTests() {
    log('\n========================================', 'cyan');
    log('  PRUEBA DE ENDPOINTS - API FINANZAS', 'cyan');
    log('========================================\n', 'cyan');

    // 1. AUTH - LOGIN
    log('\n[1] AUTENTICACIÓN', 'blue');
    const loginData = await testEndpoint(
        'POST /auth/login',
        'POST',
        '/auth/login',
        {
            usuario: 'nana',
            contrasena: '1234Nana'
        }
    );

    if (loginData && loginData.token) {
        authToken = loginData.token;
        sessionId = loginData.session_id;
        log(`Token obtenido: ${authToken.substring(0, 20)}...`, 'green');
    } else {
        log('⚠ No se pudo obtener el token. Las siguientes pruebas fallarán.', 'yellow');
        return;
    }

    const authHeaders = { Authorization: `Bearer ${authToken}` };

    // 2. CUENTAS
    log('\n[2] CUENTAS', 'blue');
    await testEndpoint('GET /cuentas', 'GET', '/cuentas', null, authHeaders);

    const nuevaCuenta = await testEndpoint(
        'POST /cuentas',
        'POST',
        '/cuentas',
        {
            nombre_cuenta: 'Banco Test',
            tipo_cuenta: 'banco',
            codigo_moneda: 'BOB',
            saldo_inicial_cuenta: 1000
        },
        authHeaders
    );

    let idCuenta = nuevaCuenta?.id_cuenta || 1;
    await testEndpoint(`GET /cuentas/${idCuenta}`, 'GET', `/cuentas/${idCuenta}`, null, authHeaders);
    await testEndpoint(
        `PUT /cuentas/${idCuenta}`,
        'PUT',
        `/cuentas/${idCuenta}`,
        { nombre_cuenta: 'Banco Test Actualizado' },
        authHeaders
    );

    // 3. CATEGORÍAS
    log('\n[3] CATEGORÍAS', 'blue');
    await testEndpoint('GET /categorias', 'GET', '/categorias', null, authHeaders);
    await testEndpoint('GET /categorias?tipo=gasto', 'GET', '/categorias?tipo=gasto', null, authHeaders);
    await testEndpoint('GET /categorias?tipo=ingreso', 'GET', '/categorias?tipo=ingreso', null, authHeaders);

    const nuevaCategoria = await testEndpoint(
        'POST /categorias',
        'POST',
        '/categorias',
        {
            nombre_categoria: 'Test Categoria',
            tipo_categoria: 'gasto',
            color_hex_categoria: '#ff0000'
        },
        authHeaders
    );

    let idCategoria = nuevaCategoria?.id_categoria || 1;
    await testEndpoint(`GET /categorias/${idCategoria}`, 'GET', `/categorias/${idCategoria}`, null, authHeaders);
    await testEndpoint(
        `PUT /categorias/${idCategoria}`,
        'PUT',
        `/categorias/${idCategoria}`,
        { nombre_categoria: 'Test Categoria Actualizada' },
        authHeaders
    );

    // 4. TRANSACCIONES
    log('\n[4] TRANSACCIONES', 'blue');
    await testEndpoint('GET /transacciones', 'GET', '/transacciones', null, authHeaders);

    const nuevaTransaccion = await testEndpoint(
        'POST /transacciones',
        'POST',
        '/transacciones',
        {
            id_cuenta: idCuenta,
            tipo_transaccion: 'gasto',
            monto_transaccion: 50.00,
            fecha_transaccion: '2025-12-04',
            id_categoria: idCategoria,
            descripcion_transaccion: 'Transacción de prueba'
        },
        authHeaders
    );

    let idTransaccion = nuevaTransaccion?.id_transaccion || 1;
    await testEndpoint(`GET /transacciones/${idTransaccion}`, 'GET', `/transacciones/${idTransaccion}`, null, authHeaders);
    await testEndpoint(
        `PUT /transacciones/${idTransaccion}`,
        'PUT',
        `/transacciones/${idTransaccion}`,
        { monto_transaccion: 75.00, descripcion_transaccion: 'Transacción actualizada' },
        authHeaders
    );

    // 5. USUARIOS Y ROLES
    log('\n[5] USUARIOS Y ROLES', 'blue');
    await testEndpoint('GET /usuarios', 'GET', '/usuarios', null, authHeaders);
    await testEndpoint('GET /roles', 'GET', '/roles', null, authHeaders);

    // 6. SESIONES
    log('\n[6] SESIONES', 'blue');
    await testEndpoint('GET /auth/sesiones', 'GET', '/auth/sesiones', null, authHeaders);

    // 7. REPORTES
    log('\n[7] REPORTES', 'blue');
    await testEndpoint('GET /reportes/balance', 'GET', '/reportes/balance', null, authHeaders);

    // 8. LOGOUT
    log('\n[8] LOGOUT', 'blue');
    await testEndpoint(
        'POST /auth/logout',
        'POST',
        '/auth/logout',
        { session_id: sessionId },
        authHeaders
    );

    // LIMPIEZA (opcional - comentado para no eliminar datos de prueba)
    // log('\n[9] LIMPIEZA', 'blue');
    // await testEndpoint(`DELETE /transacciones/${idTransaccion}`, 'DELETE', `/transacciones/${idTransaccion}`, null, authHeaders);
    // await testEndpoint(`DELETE /categorias/${idCategoria}`, 'DELETE', `/categorias/${idCategoria}`, null, authHeaders);
    // await testEndpoint(`DELETE /cuentas/${idCuenta}`, 'DELETE', `/cuentas/${idCuenta}`, null, authHeaders);

    log('\n========================================', 'cyan');
    log('  PRUEBAS COMPLETADAS', 'cyan');
    log('========================================\n', 'cyan');
}

// Ejecutar pruebas
runTests().catch(error => {
    log(`\nError fatal: ${error.message}`, 'red');
    process.exit(1);
});

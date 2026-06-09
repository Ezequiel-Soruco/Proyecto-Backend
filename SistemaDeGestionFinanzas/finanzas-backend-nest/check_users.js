const mysql = require('mysql2/promise');

async function checkUsers() {
    const connection = await mysql.createConnection({
        host: '127.0.0.1',
        user: 'root',
        password: '',
        database: 'finanzas',
    });

    const [rows] = await connection.query('SELECT id_usuario, nombre_usuario, correo_electronico, estado_usuario, contrasena_encriptada FROM usuarios');
    console.log(JSON.stringify(rows, null, 2));
    await connection.end();
}

checkUsers().catch(console.error);

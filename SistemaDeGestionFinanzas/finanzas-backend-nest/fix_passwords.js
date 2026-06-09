const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

async function fixPasswords() {
    const connection = await mysql.createConnection({
        host: '127.0.0.1',
        user: 'root',
        password: '',
        database: 'finanzas',
    });

    const saltRounds = 10;
    const hash = await bcrypt.hash('admin123', saltRounds);

    await connection.query('UPDATE usuarios SET contrasena_encriptada = ?', [hash]);
    console.log("¡Contraseñas de todos los usuarios actualizadas a 'admin123' exitosamente (con Bcrypt)!");

    await connection.end();
}

fixPasswords().catch(console.error);

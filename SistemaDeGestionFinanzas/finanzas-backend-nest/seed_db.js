const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function seed() {
    const connection = await mysql.createConnection({
        host: '127.0.0.1',
        user: 'root',
        password: '',
        database: 'finanzas',
        multipleStatements: true
    });

    const sqlPath = path.join(__dirname, '../setup_db_final.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log("Conectado a MySQL, ejecutando script de inicialización...");
    await connection.query(sql);
    console.log("Script SQL ejecutado con éxito.");
    await connection.end();
}

seed().catch(err => {
    console.error("Error ejecutando script SQL:", err);
    process.exit(1);
});

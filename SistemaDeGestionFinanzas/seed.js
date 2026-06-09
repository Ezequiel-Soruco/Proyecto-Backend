import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function seed() {
    const connection = await mysql.createConnection({
        host: '127.0.0.1',
        user: 'root',
        password: '',
        database: 'finanzas',
        multipleStatements: true
    });

    const sqlPath = path.join(__dirname, 'setup_roles.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('Running SQL seed...');
    await connection.query(sql);
    console.log('Seed completed successfully.');

    await connection.end();
}

seed().catch(err => {
    console.error('Error during seed:', err);
    process.exit(1);
});

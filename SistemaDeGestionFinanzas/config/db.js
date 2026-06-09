import mysql from 'mysql2/promise';

export const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',         
  database: 'finanzas',
  waitForConnections: true,
  connectionLimit: 10
});

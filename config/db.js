const mysql = require('mysql2/promise');

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'db_gestion' // remplace par ton nom de base
});

module.exports = db;

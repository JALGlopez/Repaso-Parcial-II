const mysql = require('mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',      // cambia si tu usuario es diferente
  password: 'Admin123456', // tu contraseña
  database: 'ventas_empresa'
});

connection.connect((err) => {
  if (err) {
    console.error("❌ Error conectando a MySQL:", err.message);
    return;
  }
  console.log("✅ Conectado a la base de datos MySQL");
});

module.exports = connection;

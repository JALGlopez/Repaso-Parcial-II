console.log("🚀 Iniciando servidor...");

const express = require('express');
const bodyParser = require('body-parser');
const methodOverride = require('method-override');
const db = require('./db');

const app = express();
app.set('view engine', 'ejs');
app.use(bodyParser.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static('public'));

// 🔹 Test conexión rápida
db.query('SELECT 1+1 AS prueba', (err, results) => {
  if (err) console.error("❌ Error en MySQL:", err.message);
  else console.log("✅ MySQL funcionando:", results[0]);
});

// =======================
// CRUD PRODUCTOS
// =======================

// Listar productos con marca
app.get('/', (req, res) => {
  db.query(
    'SELECT p.*, m.nombre AS marca_nombre FROM productos p LEFT JOIN marcas m ON p.marca_id = m.id',
    (err, results) => {
      if (err) {
        console.error("❌ Error al listar productos:", err.message);
        res.send("Error al conectar con la base de datos");
        return;
      }
      res.render('index', { productos: results });
    }
  );
});

// Formulario agregar producto (con marcas)
app.get('/add', (req, res) => {
  db.query('SELECT * FROM marcas', (err, marcas) => {
    if (err) {
      console.error("❌ Error al obtener marcas:", err.message);
      res.send("Error al cargar marcas");
      return;
    }
    res.render('add', { marcas }); // <-- PASAMOS marcas al formulario
  });
});

// Crear producto
app.post('/add', (req, res) => {
  const { nombre, precio, stock, marca_id } = req.body;
  db.query(
    'INSERT INTO productos (nombre, precio, stock, marca_id) VALUES (?, ?, ?, ?)',
    [nombre, precio, stock, marca_id],
    (err) => {
      if (err) {
        console.error("❌ Error al agregar producto:", err.message);
        res.send("Error al agregar producto");
        return;
      }
      res.redirect('/');
    }
  );
});

// Formulario editar producto
app.get('/edit/:id', (req, res) => {
  db.query('SELECT * FROM productos WHERE id = ?', [req.params.id], (err, result) => {
    if (err) {
      console.error("❌ Error al obtener producto:", err.message);
      res.send("Error al obtener producto");
      return;
    }
    if (result.length === 0) return res.send("Producto no encontrado");

    db.query('SELECT * FROM marcas', (err2, marcas) => {
      if (err2) {
        console.error("❌ Error al cargar marcas:", err2.message);
        res.send("Error al cargar marcas");
        return;
      }
      res.render('edit', { producto: result[0], marcas });
    });
  });
});

// Actualizar producto
app.put('/edit/:id', (req, res) => {
  const { nombre, precio, stock, marca_id } = req.body;
  db.query(
    'UPDATE productos SET nombre=?, precio=?, stock=?, marca_id=? WHERE id=?',
    [nombre, precio, stock, marca_id, req.params.id],
    (err) => {
      if (err) {
        console.error("❌ Error al actualizar producto:", err.message);
        res.send("Error al actualizar producto");
        return;
      }
      res.redirect('/');
    }
  );
});

// Eliminar producto
app.delete('/delete/:id', (req, res) => {
  db.query('DELETE FROM productos WHERE id = ?', [req.params.id], (err) => {
    if (err) {
      console.error("❌ Error al eliminar producto:", err.message);
      res.send("Error al eliminar producto");
      return;
    }
    res.redirect('/');
  });
});

// =======================
// CRUD MARCAS
// =======================

// Listar marcas
app.get('/marcas', (req, res) => {
  db.query('SELECT * FROM marcas', (err, results) => {
    if (err) {
      console.error("❌ Error al listar marcas:", err.message);
      res.send("Error al listar marcas");
      return;
    }
    res.render('marcas', { marcas: results });
  });
});

// Formulario agregar marca
app.get('/marcas/add', (req, res) => res.render('addMarca'));

// Crear marca
app.post('/marcas/add', (req, res) => {
  const { nombre } = req.body;
  db.query('INSERT INTO marcas (nombre) VALUES (?)', [nombre], (err) => {
    if (err) {
      console.error("❌ Error al agregar marca:", err.message);
      res.send("Error al agregar marca");
      return;
    }
    res.redirect('/marcas');
  });
});

// Eliminar marca
app.delete('/marcas/delete/:id', (req, res) => {
  db.query('DELETE FROM marcas WHERE id=?', [req.params.id], (err) => {
    if (err) {
      console.error("❌ Error al eliminar marca:", err.message);
      res.send("Error al eliminar marca");
      return;
    }
    res.redirect('/marcas');
  });
});

// =======================
// Servidor
// =======================
app.listen(3000, () => console.log('🚀 Servidor en http://localhost:3000'));

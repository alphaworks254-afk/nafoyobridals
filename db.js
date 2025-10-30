const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'products.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database (db.js).');
    initialize();
  }
});

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

async function initialize() {
  await run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    image TEXT NOT NULL,
    stock INTEGER DEFAULT 10,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Insert default static products if they don't exist
  const staticProducts = [
    { name: 'Elegant Wedding Gown', price: 300, image: 'img/0-6495_gown-wedding-dress-png-clip-art-wedding-gown-png.png' },
    { name: 'Vintage Wedding Gown', price: 250, image: 'img/goun 3.webp' },
    { name: 'Modern Wedding Gown', price: 400, image: 'img/goun 4.jpeg' },
    { name: 'Classic Wedding Gown', price: 350, image: 'img/goun 5.jpg' },
    { name: 'Groom Gown', price: 180, image: 'img/goun 6.jpg' },
    { name: 'Bridal goun', price: 50, image: 'img/goun 9.jpeg' },
    { name: 'Meermaid goun', price: 30, image: 'img/goun7.jpeg' },
    { name: 'Long tail dress', price: 80, image: 'img/goun2.jpg' }
  ];

  for (const p of staticProducts) {
    try {
      const row = await get('SELECT id FROM products WHERE name = ?', [p.name]);
      if (!row) {
        await run('INSERT INTO products (name, price, image, stock) VALUES (?, ?, ?, ?)', [p.name, p.price, p.image, 10]);
      }
    } catch (err) {
      console.error('Error ensuring static product:', err.message);
    }
  }
}

async function getAllProducts() {
  const rows = await all('SELECT * FROM products ORDER BY created_at DESC');
  return rows;
}

async function addProduct({ name, price, image, stock = 10 }) {
  if (!name || !price || !image) throw new Error('Missing fields');
  const result = await run('INSERT INTO products (name, price, image, stock) VALUES (?, ?, ?, ?)', [name, parseFloat(price), image, stock]);
  return result.lastID;
}

async function deleteProduct(id) {
  const res = await run('DELETE FROM products WHERE id = ?', [id]);
  return res.changes || 0;
}

module.exports = {
  getAllProducts,
  addProduct,
  deleteProduct,
  // expose raw db for advanced ops if needed
  _db: db,
};

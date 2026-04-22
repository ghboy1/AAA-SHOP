/**
 * AAA Appliance Manager — SQLite Database Service
 * Uses expo-sqlite v13 (compatible with Expo Go SDK 51)
 * All data lives 100% on the phone. No internet needed.
 */

import * as SQLite from 'expo-sqlite';

// ─────────────────────────────────────────────────────────────────────────────
// DATABASE CONNECTION
// ─────────────────────────────────────────────────────────────────────────────
let _db = null;

const getDB = () => {
  if (!_db) _db = SQLite.openDatabase('aaa_appliance.db');
  return _db;
};

// ─────────────────────────────────────────────────────────────────────────────
// PROMISE WRAPPERS  (expo-sqlite v13 uses callback API)
// ─────────────────────────────────────────────────────────────────────────────

/** Run a write statement (INSERT / UPDATE / DELETE / CREATE) */
const run = (sql, params = []) =>
  new Promise((resolve, reject) =>
    getDB().transaction(
      tx => tx.executeSql(sql, params, (_, res) => resolve(res)),
      err => reject(new Error(err.message || String(err)))
    )
  );

/** Run multiple write statements in one transaction */
const runBatch = (statements) =>
  new Promise((resolve, reject) =>
    getDB().transaction(
      tx => {
        for (const { sql, params = [] } of statements) {
          tx.executeSql(sql, params);
        }
      },
      err => reject(new Error(err.message || String(err))),
      () => resolve()
    )
  );

/** Read rows — returns array */
const query = (sql, params = []) =>
  new Promise((resolve, reject) =>
    getDB().readTransaction(
      tx => tx.executeSql(
        sql, params,
        (_, res) => resolve(res.rows._array),
        (_, err) => { reject(new Error(err.message || String(err))); return false; }
      ),
      err => reject(new Error(err.message || String(err)))
    )
  );

/** Read one row or null */
const queryFirst = async (sql, params = []) => {
  const rows = await query(sql, params);
  return rows[0] || null;
};

// ─────────────────────────────────────────────────────────────────────────────
// INITIALISE — CREATE TABLES
// ─────────────────────────────────────────────────────────────────────────────
export const initDatabase = async () => {
  await runBatch([
    { sql: `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        full_name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'worker',
        is_active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT (datetime('now'))
      )` },
    { sql: `CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        created_at TEXT DEFAULT (datetime('now'))
      )` },
    { sql: `CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        sku TEXT,
        category_id INTEGER,
        cost_price REAL DEFAULT 0,
        selling_price REAL DEFAULT 0,
        stock_qty INTEGER DEFAULT 0,
        is_active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      )` },
    { sql: `CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        receipt_number TEXT UNIQUE NOT NULL,
        user_id INTEGER NOT NULL,
        total_amount REAL DEFAULT 0,
        total_cost REAL DEFAULT 0,
        payment_method TEXT DEFAULT 'Cash',
        customer_name TEXT,
        notes TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      )` },
    { sql: `CREATE TABLE IF NOT EXISTS sale_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sale_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        product_name TEXT NOT NULL,
        quantity INTEGER DEFAULT 1,
        unit_price REAL NOT NULL,
        unit_cost REAL NOT NULL,
        subtotal REAL NOT NULL
      )` },
    { sql: `CREATE TABLE IF NOT EXISTS stock_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL,
        user_id INTEGER,
        change_type TEXT NOT NULL,
        qty_before INTEGER NOT NULL,
        qty_change INTEGER NOT NULL,
        qty_after INTEGER NOT NULL,
        reason TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      )` },
    { sql: `CREATE TABLE IF NOT EXISTS activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        action TEXT NOT NULL,
        details TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      )` },
  ]);

  await seedDefaults();
};

// ─────────────────────────────────────────────────────────────────────────────
// SEED DEFAULTS
// ─────────────────────────────────────────────────────────────────────────────
const seedDefaults = async () => {
  const owner = await queryFirst(`SELECT id FROM users WHERE username = 'owner'`);
  if (!owner) {
    await run(
      `INSERT INTO users (username, full_name, password_hash, role) VALUES (?, ?, ?, ?)`,
      ['owner', 'Shop Owner', hashPassword('admin123'), 'owner']
    );
  }
  const defaultCats = [
    'Refrigerators','Televisions','Fans','Blenders','Rice Cookers',
    'Microwaves','Air Conditioners','Washing Machines','Irons','Kettles','Other',
  ];
  for (const name of defaultCats) {
    const ex = await queryFirst(`SELECT id FROM categories WHERE name=?`, [name]);
    if (!ex) await run(`INSERT INTO categories (name) VALUES (?)`, [name]);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PASSWORD HASH
// ─────────────────────────────────────────────────────────────────────────────
export const hashPassword = (password) => {
  let hash = 0;
  const str = password + 'aaa-salt-kumasi-2025';
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + c;
    hash = hash & hash;
  }
  return `aaa_${Math.abs(hash).toString(16)}_${str.length}`;
};

// ─────────────────────────────────────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────────────────────────────────────
export const loginUser = (username, password) =>
  queryFirst(
    `SELECT id, username, full_name, role FROM users
     WHERE username=? AND password_hash=? AND is_active=1`,
    [username.trim().toLowerCase(), hashPassword(password)]
  );

// ─────────────────────────────────────────────────────────────────────────────
// USERS
// ─────────────────────────────────────────────────────────────────────────────
export const getAllUsers = () =>
  query(`SELECT * FROM users ORDER BY created_at DESC`);

export const addUser = (username, fullName, password, role) =>
  run(
    `INSERT INTO users (username, full_name, password_hash, role) VALUES (?,?,?,?)`,
    [username.toLowerCase(), fullName, hashPassword(password), role]
  );

export const toggleUser = (userId) =>
  run(`UPDATE users SET is_active=CASE WHEN is_active=1 THEN 0 ELSE 1 END WHERE id=?`, [userId]);

export const resetPassword = (userId, newPassword) =>
  run(`UPDATE users SET password_hash=? WHERE id=?`, [hashPassword(newPassword), userId]);

// ─────────────────────────────────────────────────────────────────────────────
// CATEGORIES
// ─────────────────────────────────────────────────────────────────────────────
export const getCategories = () =>
  query(`SELECT * FROM categories ORDER BY name`);

export const addCategory = (name) =>
  run(`INSERT INTO categories (name) VALUES (?)`, [name]);

export const deleteCategory = (id) =>
  run(`DELETE FROM categories WHERE id=?`, [id]);

export const getCategoryProductCount = (catId) =>
  queryFirst(`SELECT COUNT(*) as cnt FROM products WHERE category_id=?`, [catId])
    .then(r => r?.cnt || 0);

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCTS
// ─────────────────────────────────────────────────────────────────────────────
export const getAllProducts = (search = '', categoryId = null) => {
  let sql = `SELECT p.*, c.name as category_name
             FROM products p LEFT JOIN categories c ON p.category_id=c.id
             WHERE p.is_active=1 AND p.stock_qty>0`;
  const params = [];
  if (categoryId) { sql += ` AND p.category_id=?`; params.push(categoryId); }
  if (search)     { sql += ` AND p.name LIKE ?`;   params.push(`%${search}%`); }
  return query(sql + ` ORDER BY p.name`, params);
};

export const getInventoryProducts = (search = '', categoryId = null) => {
  let sql = `SELECT p.*, c.name as category_name
             FROM products p LEFT JOIN categories c ON p.category_id=c.id
             WHERE 1=1`;
  const params = [];
  if (categoryId) { sql += ` AND p.category_id=?`; params.push(categoryId); }
  if (search)     { sql += ` AND p.name LIKE ?`;   params.push(`%${search}%`); }
  return query(sql + ` ORDER BY p.name`, params);
};

export const addProduct = async (name, sku, categoryId, costPrice, sellingPrice, stockQty, userId) => {
  const res = await run(
    `INSERT INTO products (name,sku,category_id,cost_price,selling_price,stock_qty) VALUES (?,?,?,?,?,?)`,
    [name, sku||null, categoryId||null, costPrice, sellingPrice, stockQty]
  );
  if (stockQty > 0) {
    await run(
      `INSERT INTO stock_logs (product_id,user_id,change_type,qty_before,qty_change,qty_after,reason)
       VALUES (?,?,'new_product',0,?,?,'Initial stock')`,
      [res.insertId, userId, stockQty, stockQty]
    );
  }
  return res.insertId;
};

export const updateProduct = (id, name, sku, categoryId, costPrice, sellingPrice) =>
  run(
    `UPDATE products SET name=?,sku=?,category_id=?,cost_price=?,selling_price=?,updated_at=datetime('now') WHERE id=?`,
    [name, sku||null, categoryId||null, costPrice, sellingPrice, id]
  );

export const toggleProduct = (id) =>
  run(`UPDATE products SET is_active=CASE WHEN is_active=1 THEN 0 ELSE 1 END WHERE id=?`, [id]);

export const adjustStock = async (productId, userId, adjType, qty, reason) => {
  const product = await queryFirst(`SELECT stock_qty FROM products WHERE id=?`, [productId]);
  const qtyBefore = product.stock_qty;
  const qtyChange = adjType === 'add' ? qty : -qty;
  const qtyAfter  = qtyBefore + qtyChange;
  await run(`UPDATE products SET stock_qty=? WHERE id=?`, [qtyAfter, productId]);
  await run(
    `INSERT INTO stock_logs (product_id,user_id,change_type,qty_before,qty_change,qty_after,reason)
     VALUES (?,?,'adjustment',?,?,?,?)`,
    [productId, userId, qtyBefore, qtyChange, qtyAfter, reason]
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// SALES
// ─────────────────────────────────────────────────────────────────────────────
export const generateReceiptNo = () => {
  const d    = new Date().toISOString().slice(0,10).replace(/-/g,'');
  const rand = Math.random().toString(36).substring(2,6).toUpperCase();
  return `AAA-${d}-${rand}`;
};

export const processSale = async (userId, cart, paymentMethod, customerName) => {
  const receiptNo = generateReceiptNo();
  let totalAmount = 0;
  let totalCost   = 0;

  // Validate stock
  const productMap = {};
  for (const item of cart) {
    const p = await queryFirst(`SELECT * FROM products WHERE id=?`, [item.product_id]);
    if (!p || p.stock_qty < item.quantity) {
      throw new Error(`Not enough stock for "${p?.name || 'item'}". Only ${p?.stock_qty ?? 0} left.`);
    }
    productMap[item.product_id] = p;
  }

  // Create sale
  const saleRes = await run(
    `INSERT INTO sales (receipt_number,user_id,payment_method,customer_name,total_amount,total_cost)
     VALUES (?,?,?,?,0,0)`,
    [receiptNo, userId, paymentMethod, customerName||null]
  );
  const saleId = saleRes.insertId;

  // Items + stock deduction
  for (const item of cart) {
    const p        = productMap[item.product_id];
    const subtotal = p.selling_price * item.quantity;
    const costSub  = p.cost_price    * item.quantity;
    totalAmount   += subtotal;
    totalCost     += costSub;

    await run(
      `INSERT INTO sale_items (sale_id,product_id,product_name,quantity,unit_price,unit_cost,subtotal)
       VALUES (?,?,?,?,?,?,?)`,
      [saleId, p.id, p.name, item.quantity, p.selling_price, p.cost_price, subtotal]
    );

    const qtyBefore = p.stock_qty;
    await run(`UPDATE products SET stock_qty=stock_qty-? WHERE id=?`, [item.quantity, p.id]);
    await run(
      `INSERT INTO stock_logs (product_id,user_id,change_type,qty_before,qty_change,qty_after,reason)
       VALUES (?,?,'sale',?,?,?,?)`,
      [p.id, userId, qtyBefore, -item.quantity, qtyBefore - item.quantity, `Sale ${receiptNo}`]
    );
  }

  await run(`UPDATE sales SET total_amount=?,total_cost=? WHERE id=?`, [totalAmount, totalCost, saleId]);
  await logActivity(userId, 'SALE', `Receipt ${receiptNo} | ₵${totalAmount.toFixed(2)} | ${paymentMethod}`);
  return { saleId, receiptNo, totalAmount };
};

export const getSaleWithItems = async (saleId) => {
  const sale = await queryFirst(
    `SELECT s.*, u.full_name as cashier_name FROM sales s JOIN users u ON s.user_id=u.id WHERE s.id=?`,
    [saleId]
  );
  if (sale) sale.items = await query(`SELECT * FROM sale_items WHERE sale_id=?`, [saleId]);
  return sale;
};

// ─────────────────────────────────────────────────────────────────────────────
// REPORTS
// ─────────────────────────────────────────────────────────────────────────────
export const getSalesForDate = async (dateStr) => {
  const sales = await query(
    `SELECT s.*, u.full_name as cashier_name FROM sales s JOIN users u ON s.user_id=u.id
     WHERE date(s.created_at)=? ORDER BY s.created_at DESC`,
    [dateStr]
  );
  for (const s of sales) {
    s.items  = await query(`SELECT * FROM sale_items WHERE sale_id=?`, [s.id]);
    s.profit = s.total_amount - s.total_cost;
  }
  return sales;
};

export const getSalesForRange = async (startDate, endDate, userId = null) => {
  let sql = `SELECT s.*, u.full_name as cashier_name FROM sales s JOIN users u ON s.user_id=u.id
             WHERE date(s.created_at)>=? AND date(s.created_at)<=?`;
  const params = [startDate, endDate];
  if (userId) { sql += ` AND s.user_id=?`; params.push(userId); }
  sql += ` ORDER BY s.created_at DESC`;
  const sales = await query(sql, params);
  for (const s of sales) {
    s.items  = await query(`SELECT * FROM sale_items WHERE sale_id=?`, [s.id]);
    s.profit = s.total_amount - s.total_cost;
  }
  return sales;
};

export const getDashboardStats = async () => {
  const today      = new Date().toISOString().slice(0,10);
  const monthStart = today.slice(0,7) + '-01';

  const todaySales   = await query(`SELECT * FROM sales WHERE date(created_at)=?`, [today]);
  const todayRevenue = todaySales.reduce((s,r) => s + r.total_amount, 0);
  const todayProfit  = todaySales.reduce((s,r) => s + (r.total_amount - r.total_cost), 0);

  const monthSales   = await query(`SELECT total_amount FROM sales WHERE date(created_at)>=?`, [monthStart]);
  const monthRevenue = monthSales.reduce((s,r) => s + r.total_amount, 0);

  const lowStock = await query(`SELECT * FROM products WHERE is_active=1 AND stock_qty<=5 ORDER BY stock_qty`);
  const outRow   = await queryFirst(`SELECT COUNT(*) as cnt FROM products WHERE is_active=1 AND stock_qty=0`);
  const totRow   = await queryFirst(`SELECT COUNT(*) as cnt FROM products WHERE is_active=1`);

  // Last 7 days chart
  const chartData = [];
  for (let i = 6; i >= 0; i--) {
    const d   = new Date(); d.setDate(d.getDate() - i);
    const ds  = d.toISOString().slice(0,10);
    const rows = await query(`SELECT total_amount FROM sales WHERE date(created_at)=?`, [ds]);
    chartData.push({
      date: ds,
      label: d.toLocaleDateString('en-GH', { weekday: 'short' }),
      revenue: rows.reduce((s,r) => s + r.total_amount, 0),
    });
  }

  const recentActivity = await query(
    `SELECT a.*, u.full_name FROM activity_logs a
     LEFT JOIN users u ON a.user_id=u.id ORDER BY a.created_at DESC LIMIT 20`
  );

  return {
    todaySalesCount: todaySales.length,
    todayRevenue, todayProfit, monthRevenue,
    lowStock, outOfStock: outRow?.cnt||0, totalProducts: totRow?.cnt||0,
    chartData, recentActivity,
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// ACTIVITY LOG
// ─────────────────────────────────────────────────────────────────────────────
export const logActivity = async (userId, action, details = '') => {
  try {
    await run(`INSERT INTO activity_logs (user_id,action,details) VALUES (?,?,?)`,
      [userId||null, action, details]);
  } catch (e) { console.warn('Activity log error:', e); }
};

// ─────────────────────────────────────────────────────────────────────────────
// STOCK LOG
// ─────────────────────────────────────────────────────────────────────────────
export const getStockLogs = (limit = 100) =>
  query(
    `SELECT sl.*, p.name as product_name, u.full_name
     FROM stock_logs sl JOIN products p ON sl.product_id=p.id
     LEFT JOIN users u ON sl.user_id=u.id
     ORDER BY sl.created_at DESC LIMIT ?`,
    [limit]
  );

// ─────────────────────────────────────────────────────────────────────────────
// WHATSAPP SUMMARY
// ─────────────────────────────────────────────────────────────────────────────
export const buildDailySummary = (sales, dateStr) => {
  const totalRevenue = sales.reduce((s,r) => s + r.total_amount, 0);
  const totalProfit  = sales.reduce((s,r) => s + (r.profit||0), 0);
  const date      = new Date(dateStr + 'T12:00:00');
  const dateLabel = date.toLocaleDateString('en-GH',
    { weekday:'long', day:'2-digit', month:'long', year:'numeric' });

  let msg  = `🏪 *AAA Appliance Store — Daily Sales*\n`;
  msg     += `📅 ${dateLabel}\n`;
  msg     += `━━━━━━━━━━━━━━━━━━━━\n`;
  msg     += `🛒 Sales: *${sales.length}*\n`;
  msg     += `💰 Revenue: *₵${totalRevenue.toFixed(2)}*\n`;
  msg     += `📈 Profit: *₵${totalProfit.toFixed(2)}*\n`;
  msg     += `━━━━━━━━━━━━━━━━━━━━\n`;

  if (sales.length > 0) {
    msg += `📋 *Breakdown:*\n`;
    for (const s of sales) {
      msg += `• ${s.receipt_number} — ₵${s.total_amount.toFixed(2)} (${s.payment_method}) by ${s.cashier_name}\n`;
    }
  } else {
    msg += `_No sales recorded today._\n`;
  }
  msg += `\n_Sent from AAA Appliance Manager_ ✅`;
  return msg;
};

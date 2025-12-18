import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "db_aas",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Default export the pool so existing code can call `connection.execute(...)` and `connection.getConnection()`
export default pool;

// Also export a convenience `query` helper for callers that prefer a simple API
export async function query(sql, params = []) {
  try {
    const [rows] = await pool.execute(sql, params);
    return rows;
  } catch (error) {
    console.error('Database query error:', error);
    console.error('SQL:', sql);
    console.error('Params:', params);
    throw error;
  }
}
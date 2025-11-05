
// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

// Use mysql2 *promise* API
import mysql from 'mysql2/promise';

// Create a connection pool
const pool = mysql.createPool({
    host: 'atp.fhstp.ac.at',
    port: 8007,
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: 'cc241036',
    waitForConnections: true,
    connectionLimit: 10,   // max concurrent connections
    queueLimit: 0          // no limit on queued requests
});

// Optional: test connection on startup
pool.getConnection()
    .then(conn => {
        console.log("✅ Connected to MySQL via pool");
        conn.release();
    })
    .catch(err => {
        console.error("❌ DB connection error:", err.message);
    });

export default pool; // ✅ export the pool directly


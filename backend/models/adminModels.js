// Import bcrypt to hash passwords if needed
import bcrypt from "bcrypt";

// Import the promise-based MySQL pool (no .config)
import db from '../services/database.js';


/**
 * Get all admins from the database.
 * @returns {Promise<Array>} - List of admin user records
 */
async function getAdmins() {
    const [users] = await db.execute("SELECT * FROM casino_admin");
    return users;
}


/**
 * Get all users from the casino_users table.
 * @returns {Promise<Array>} - List of all casino users
 */
async function getUsers() {
    const [users] = await db.execute("SELECT * FROM ccl2025_user");
    return users;
}


/**
 * Get a single user by ID for editing.
 * @param {number} id - The user's ID
 * @returns {Promise<Object|null>} - The user or null if not found
 */
async function editUser(id) {
    const [user] = await db.execute("SELECT * FROM casino_users WHERE id=?", [id]);
    return user[0] || null;
}


/**
 * Add a new user to the database.
 * @param {string} username - The username
 * @param {string} status - The user's status (e.g., 'active')
 * @param {number} balance - Starting balance
 * @returns {Promise<number>} - Inserted user ID
 */
async function addUser(username, status, balance) {
    const [results] = await db.execute(
        "INSERT INTO casino_users (username, status, balance) VALUES (?, ?, ?)",
        [username, status, balance]
    );
    return results.insertId;
}


/**
 * Delete a user from the database.
 * @param {number} id - The user's ID
 * @returns {Promise<Object>} - Result of the deletion
 */
async function deleteUser(id) {
    const [results] = await db.execute("DELETE FROM casino_users WHERE id=?", [id]);
    return results;
}


/**
 * Update an existing user's information.
 * Password is hashed if not already hashed.
 * @param {string} username
 * @param {string} email
 * @param {string} password - Raw or already hashed password
 * @param {string} date_of_birth
 * @param {string} firstname
 * @param {string} lastname
 * @param {string} country
 * @param {number} vip_level
 * @param {number} balance
 * @param {number} id - User ID
 * @returns {Promise<Object>} - SQL result if successful
 */
async function updateUser(username, email, password, date_of_birth, firstname, lastname, country, vip_level, balance, id) {
    // Hash password if it's not already hashed
    if (!isHashed(password)) {
        password = await bcrypt.hash(password, 10);
    }

    const [results] = await db.execute(
        "UPDATE casino_users SET username = ?, email = ?, password = ?, date_of_birth = ?, firstname = ?, lastname = ?, country = ?, vip_level = ?, balance = ? WHERE id = ?",
        [username, email, password, date_of_birth, firstname, lastname, country, vip_level, balance, id]
    );

    // Ensure the update affected at least one row
    if (results.affectedRows === 0) {
        throw new Error("No rows were updated");
    }

    return results;
}


/**
 * Utility: Check if a password string is already hashed
 * @param {string} password
 * @returns {boolean}
 */
function isHashed(password) {
    return typeof password === 'string' && password.startsWith('$2') && password.length === 60;
}


// Export all admin-related DB functions
export default{
    getUsers,
    getAdmins,
    addUser,
    deleteUser,
    editUser,
    updateUser
};

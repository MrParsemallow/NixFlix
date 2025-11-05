// Import bcrypt to securely hash and compare passwords
import bcrypt from "bcrypt";

// Import the promise-based MySQL pool from your database config
import db from '../services/database.js';

/**
 * Get a user by ID from the 'casino_users' table.
 * @param {number} id - User ID
 * @returns {Object|null} - The user object or null if not found
 */
async function getProfiles(id) {
    const [rows] = await db.execute("SELECT * FROM ccl2025_profiles WHERE userid = ?", [id]);

    return rows // Return user or null if not found
}
async function getProfile(id) {
    const [rows] = await db.execute("SELECT * FROM ccl2025_profiles WHERE id_prof = ?", [id]);

    return rows[0] // Return user or null if not found
}

/**
 * Edit user details by ID.
 * @param {number} id - User ID
 * @param {...string} fields - User profile fields to update
 * @returns {Object} - SQL update result
 */
async function editUser(id, username, firstname, lastname, email, date_of_birth, country) {
    const [results] = await db.execute(
        "UPDATE casino_users SET username=?, firstname=?, lastname=?, email=?, date_of_birth=?, country=? WHERE id=?",
        [username, firstname, lastname, email, date_of_birth, country, id]
    );
    return results; // Return DB update result
}

async function patchProfile(id, updates) {
    const fields = Object.keys(updates);
    if (fields.length === 0) return { affectedRows: 0 };

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const values = fields.map(field => updates[field]);

    const sql = `UPDATE ccl2025_profiles SET ${setClause} WHERE id_prof = ?`;

    return await db.execute(sql, [...values, id]);
}


async function createProfile(profile, id) {

    const defaults = {
        genre: null,
        color: '#3b82f6',
        isMain: 0,
        isKids: 0,
        avatar: '{}',
        maturityRating: 'All',
        language: 'English',
        autoplay: 1,
        autoplayPreviews: 0,
        subtitles: 'Off',
        subtitleSize: 'Medium',
        pinProtected: 0,
        pin: null
    };

    const fullProfile = {
        ...defaults,
        ...profile,
        userid: id
    };

    const fields = Object.keys(fullProfile);
    const values = Object.values(fullProfile);

    const placeholders = fields.map(() => '?').join(', ');
    const fieldNames = fields.join(', ');

    const sql = `INSERT INTO ccl2025_profiles (${fieldNames}) VALUES (${placeholders})`;

    return await db.execute(sql, values);
}



/**
 * Register a new user with hashed password.
 * @param {...string} fields - User registration fields
 * @returns {number} - Inserted user ID
 */
async function registerUser( email, password, firstname, lastname) {
    // Hash the password securely
    const hash = await bcrypt.hash(password, 10);
    const profile = "Kids";

    try {
        // Insert new user into the database
        const [results] = await db.execute(
            "INSERT INTO ccl2025_user ( email, password, firstname, lastname) VALUES (?, ?, ?, ?)",
            [email, hash, firstname, lastname]
        );


        await db.execute(
            "INSERT INTO ccl2025_profiles (name, genre, userid, color, isMain, isKids, avatar, maturityRating, language, autoplay, autoplayPreviews, subtitles, subtitleSize, pinProtected, pin) VALUES (?, NULL, ?, '#10b981', 1, 0, NULL, 'All', 'English', 1, 0, 'Off', 'Medium', 0, NULL)",
            [firstname, results.insertId]
        );


        await db.execute(
            "INSERT INTO ccl2025_profiles (name, genre, userid, color, isMain, isKids, avatar, maturityRating, language, autoplay, autoplayPreviews, subtitles, subtitleSize, pinProtected, pin) VALUES (?, NULL, ?, '#10b981', 0, 1, NULL, 'Kids', 'English', 1, 0, 'Off', 'Medium', 0, NULL)",
            [profile, results.insertId]
        );

        return results.insertId;
    }catch (error) {

        throw error;
    }

}

async function socialAuth(userInfo) {
    const { email, name, picture } = userInfo;
    const profile = "Kids";

    try {
        // Check if user already exists
        const [existingUser] = await db.execute(
            "SELECT id FROM ccl2025_user WHERE email = ?",
            [email]
        );

        let userId;

        if (existingUser.length > 0) {
            // User already exists, reuse ID
            userId = existingUser[0].id;
        } else {
            // Insert new user (no password, generate dummy hash for DB consistency)
            const dummyPassword = await bcrypt.hash(email + Date.now(), 10);

            const [result] = await db.execute(
                "INSERT INTO ccl2025_user (email, password, firstname, lastname) VALUES (?, ?, ?, ?)",
                [email, dummyPassword, name, '']
            );

            userId = result.insertId;

            // Create default profile for the new user
            await db.execute(
                "INSERT INTO ccl2025_profiles (name, genre, userid, color, isMain, isKids, avatar, maturityRating, language, autoplay, autoplayPreviews, subtitles, subtitleSize, pinProtected, pin) VALUES (?, NULL, ?, '#10b981', 1, 0, ?, 'All', 'English', 1, 0, 'Off', 'Medium', 0, NULL)",
                [name, userId, picture || null]
            );

            await db.execute(
                "INSERT INTO ccl2025_profiles (name, genre, userid, color, isMain, isKids, avatar, maturityRating, language, autoplay, autoplayPreviews, subtitles, subtitleSize, pinProtected, pin) VALUES (?, NULL, ?, '#10b981', 0, 1, ?, 'Kids', 'English', 1, 0, 'Off', 'Medium', 0, NULL)",
                [profile, userId, picture || null]
            );
        }

        // Return consistent user object
        return {
            id: userId,
            email,
            name,
            avatar: picture || null,
        };
    } catch (err) {
        console.error("Social auth error:", err);
        throw err;
    }

}

/**
 * Delete a user from the database.
 * @param {number} id - User ID
 * @returns {Object} - SQL delete result
 */
async function deleteProfile(id) {
    const [results] = await db.execute("DELETE FROM ccl2025_profiles WHERE id_prof = ?", [id]);
    return results;
}
async function deleteUser(id) {
    const [results] = await db.execute("DELETE FROM ccl2025_user WHERE id = ?", [id]);
    return results;
}

// Export all model functions for use in controllers
export default{
    getProfiles,
    getProfile,
    editUser,
    registerUser,
    deleteProfile,
    deleteUser,
    patchProfile,
    createProfile,
    socialAuth,
};

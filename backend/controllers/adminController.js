// Import the admin model to interact with the database
import adminModel from "../models/adminModels.js";

/**
 * Controller: Display a list of all users for the admin panel.
 */
async function getUsers(req, res, next) {
    try {
        const users = await adminModel.getUsers();  // Fetch all users
        res.json({users})      // sends back users
    } catch (err) {
        res.status(500);
        next(err);
    }
}

/**
 * Controller: Render edit form for a single user (by ID).
 */
async function editUser(req, res, next) {
    try {
        const user = await adminModel.editUser(req.params.id); // Get user by ID
        if (!user) return res.status(404).send("User not found");
        res.json({user});
    } catch (err) {
        res.status(500);
        next(err);
    }
}

/**
 * Controller: Add a new user from admin panel.
 */
async function addUser(req, res, next) {
    const { username, status, balance } = req.body;

    try {
        await adminModel.addUser(username, status, balance);

    } catch (err) {
        res.status(500);
        next(err);
    }
}

/**
 * Controller: Delete a user by ID (admin only).
 */
async function deleteUser(req, res, next) {
    try {
        await adminModel.deleteUser(req.params.id);

    } catch (err) {
        res.status(500);
        next(err);
    }
}

/**
 * Controller: Update user info from admin form submission.
 */
async function updateUser(req, res, next) {
    const {
        username,
        email,
        password,
        date_of_birth,
        firstname,
        lastname,
        country,
        vip_level,
        balance
    } = req.body;

    const { id } = req.params;

    try {
        await adminModel.updateUser(
            username,
            email,
            password,
            date_of_birth,
            firstname,
            lastname,
            country,
            vip_level,
            balance,
            id
        );


    } catch (err) {
        res.status(500);
        next(err);
    }
}

// Export admin controller methods
export default{
    getUsers,
    addUser,
    deleteUser,
    editUser,
    updateUser
};

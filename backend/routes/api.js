import express from 'express';
import userController from '../controllers/userController.js';
const router = express.Router();
import authenticationService from '../services/authentications.js';
import userModel from '../models/userModels.js';
import adminModels from '../models/adminModels.js';




router.route('/login')
    .post(async (req, res, next) => {
        try {
            const adminUsers = await adminModels.getAdmins();
            console.log(req.body)
            // Try authenticating as admin
            return await authenticationService.authenticateAdmin(req.body, adminUsers, res);

        } catch (adminErr) {
            // If not in admin table, try normal users
            try {
                const users = await adminModels.getUsers();

                // Authenticate as normal user
                return await authenticationService.authenticateUser(req.body, users, res);

            } catch (userErr) {
                // Something went wrong with user lookup or auth
                res.status(500)
                next(userErr);
            }
        }
    });

router.post('/auth/google', userController.socialAuth)

router.post('/register', userController.registerUser);


export default router;
import express from 'express';
const router = express.Router();

import adminController from '../controllers/adminController.js';
import authenticationService from '../services/authentications.js';

// ✅ Protect ALL admin routes with authenticationService.authenticateJWTForAdmin
router.use(authenticationService.authenticateJWTForAdmin)

// Admin dashboard: view all users
router.get('/users', adminController.getUsers);

// Add a user (admin-only)
router.post('/add-user', adminController.addUser);

// Delete a user (admin-only)
router.post('/delete-user/:id', adminController.deleteUser);

// Update an existing user (admin-only)
router.post('/edit-user/:id', adminController.updateUser);

// Render edit form for a user (admin-only)
router.get('/edit-user/:id', adminController.editUser);

export default router;

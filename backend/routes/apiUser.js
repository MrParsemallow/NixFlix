import express from 'express';
const router = express.Router();

import TorrentSearchApi from 'torrent-search-api';


import userController from '../controllers/userController.js';
import authenticationService from '../services/authentications.js';


router.use(authenticationService.authenticateJWTForUser)


router.get('/profile', userController.getProfiles);
router.get('/profile/:id', userController.getProfile);
router.patch("/profile/:id/update", userController.patchProfile)
router.post("/profile/create", userController.createProfile)
router.delete("/profile/:id/delete", userController.deleteProfile)


//  Edit own profile (GET + POST)
router.post('/edit-profile', userController.editUser);


//  Delete own account
router.post('/delete', userController.deleteUser);






export default router;

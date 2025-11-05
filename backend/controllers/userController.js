// Import the user model to interact with the database
import userModel from '../models/userModels.js';
import jwt from 'jsonwebtoken';
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET; // for regular users
/**
 * Controller: Get a user's profile (based on JWT)
 */
async function getProfiles(req, res, next) {
    try {

        const user = await userModel.getProfiles(req.user.id);

        if (!req.user || !req.user.id) {
            return res.json({message: 'User not found'});
        }
        res.json(user);

    } catch (err) {
        res.status(500);
        next(err);
    }
}
async function getProfile(req, res, next) {
    try {

        const user = await userModel.getProfile(req.params.id);

        if (!req.user || !req.user.id) {
            return res.json({message: 'User not found'});
        }

        res.json(user);

    } catch (err) {
        res.status(500);
        next(err);
    }
}
/**
 * Controller: Register a new user
 */
async function registerUser(req, res, next) {
    const { email, password, firstname, lastname } = req.body;

    try {
        await userModel.registerUser(email, password, firstname, lastname);

        res.json({message: 'User registered successfully'});
    } catch (err) {
        res.status(500);
        next(err);
    }
}

async function patchProfile(req, res, next) {
    const { id } = req.params;
    const updates = req.body;

    try {
        const result = await userModel.patchProfile(id, updates); // use your own model
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        const updatedProfile = await userModel.getProfile(id);
        res.json(updatedProfile);
    } catch (err) {

        res.status(500).json({ message: 'Update failed' });
    }
}

async function createProfile(req, res, next) {
    const profile = req.body;
    const id = req.user.id;

    try {
        await userModel.createProfile(profile, id);

        res.json({message: 'User registered successfully'});
    } catch (err) {
        res.status(500);
        next(err);
    }
}
async function socialAuth(req, res, next) {
    const { access_token } = req.body;
    try {

        const googleRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: {
                Authorization: `Bearer ${access_token}`,
            },
        });

        const userInfo = await googleRes.json();

        if (!userInfo || !userInfo.email) {
            return res.status(401).json({ error: 'Invalid Google token' });
        }


        const user = await userModel.socialAuth(userInfo)

        const token = jwt.sign({ id: user.id }, ACCESS_TOKEN_SECRET, { expiresIn: '1h' });

        res.json({token: token})
    }catch (err) {

        console.error('Google auth error:', err);
        res.status(500).json({ error: 'Internal server error' });

    }
}



/**
 * Controller: Save edited user profile (uses JWT ID)
 */
async function editUser(req, res, next) {
    const { username, firstname, lastname, email, date_of_birth, country } = req.body;
    try {
        await userModel.editUser(req.user.id, username, firstname, lastname, email, date_of_birth, country);
        res.json({message: 'User edited successfully'});
    } catch (err) {
        res.status(500);
        next(err);
    }
}


/**
 * Controller: Delete logged-in user (based on JWT)
 */
async function deleteProfile(req, res, next) {
    const { id } = req.params;
    console.log(id)
    try {
        await userModel.deleteProfile(id);
        res.json({message: 'Profile deleted successfully'});
    } catch (err) {
        res.status(500);
        next(err);
    }
}

async function deleteUser(req, res, next) {
    try {
        await userModel.deleteUser(req.params.id);
        res.json({message: 'User deleted successfully'});
    } catch (err) {
        res.status(500);
        next(err);
    }
}



// Export functions
export default{
    getProfiles,
    getProfile,
    registerUser,
    editUser,
    deleteProfile,
    deleteUser,
    patchProfile,
    createProfile,
    socialAuth,
};

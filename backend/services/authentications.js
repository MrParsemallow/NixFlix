// Import JWT for token generation and bcrypt for password hashing
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'

// Secret keys for signing tokens
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET; // for regular users
const ACCESS_TOKEN_SECRET_ADMIN = process.env.ACCESS_TOKEN_SECRET_ADMIN; // for admins

/**
 * Authenticate admin credentials
 */
async function authenticateAdmin({email, password}, admins, res){
    // Find the admin by username
    const admin = admins.find(a => {
        return a.email === email
    })


    // If admin exists and password matches
    if (admin && await checkPassword(password, admin.password)){
        // Generate admin access token
        const accessToken = jwt.sign(
            {id: admin.id, name: admin.username, role: "admin"},
            ACCESS_TOKEN_SECRET_ADMIN,
            {expiresIn: '1d'}
        )


        res.json({ token: accessToken });
    }
    else{
        // If authentication fails, throw error
        throw new Error("Not an admin");
    }
}


/**
 * Authenticate user credentials
 */
async function authenticateUser({email, password}, users, res){
    // Find the user by username
    const user = users.find(u => {
        return u.email === email
    });
    console.log(user);

    // If user exists and password matches
    if(user && await checkPassword(password, user.password)){
        // Generate user access token
        const accessToken = jwt.sign(
            {id: user.id, name: user.username, role: "user"},
            ACCESS_TOKEN_SECRET,
            {expiresIn: '1d'}
        )


        res.json({ token: accessToken });
    }
    else{
        // On failure, redirect to login with error query
        res.json({error: "error"}); // redirect to pop-up
    }
}


/**
 * Middleware to authenticate JWT tokens
 */
function authenticateJWTForUser(req, res, next) {

    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }
    try {
        let decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        req.user = decoded;

        return next();
    } catch (err) {
        res.status(401);
        next(err);
    }
}

function authenticateJWTForAdmin(req, res, next) {

    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }
    try {
        let decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET_ADMIN);
        req.user = decoded;
        return next();
    } catch (err) {
        res.status(401);
        next(err);
    }
}



/**
 * Compare plaintext password with hashed password
 */
async function checkPassword(password, hash){

    let pw = await bcrypt.compare(password, hash)
    return pw;
}


// Export all functions
export default {
    authenticateUser,
    authenticateAdmin,
    authenticateJWTForAdmin,
    authenticateJWTForUser
};

// Base URL for all API endpoints
//const BASE_URL = 'https://cc241036-10699.node.fhstp.cc/api';
const BASE_URL = 'http://localhost:3000/api';


import dotenv from 'dotenv';
dotenv.config();

const APIKEY = process.env.APIKEY;
/**
 * Authenticate a user and retrieve a JWT token.
 * @param {string} email - User's email address
 * @param {string} password - User's password
 * @returns {Promise<Object>} - Response data containing authentication token
 * @throws {Error} - If the response is not OK
 */
export const login = async (email, password) => {
    const response = await fetch(`${BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });

    const data = await response.json(); // Parse JSON response

    if (!response.ok) {
        // Throw an error if login failed
        throw new Error(data.message || 'Login failed');
    }

    return data;
};

/**
 * Fetch all users from the API.
 * @param {string} token - JWT token for authorization
 * @param profid
 * @returns {Promise<Array>} - Array of user objects
 * @throws {Error} - If the response is not OK
 */
export const getProfiles = async (token) => {
    const response = await fetch(`${BASE_URL}/user/profile`, {
        headers: { 'Authorization': `Bearer ${token}` },

    });

    const data = await response.json(); // Parse JSON

    if (!response.ok) {
        // Throw an error if the request failed
        throw new Error(data.message || 'Fetching users failed');
    }

    return data;
};

/**
 * Fetch a single user's details by ID.
 * @param {string} token - JWT token for authorization
 * @param {string} id - ID of the user to retrieve
 * @returns {Promise<Object>} - User object
 * @throws {Error} - If the response is not OK
 */
export const getProfile = async (token, id) => {
    const response = await fetch(`${BASE_URL}/user/profile/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` },
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Fetching user failed');
    }

    return data;
};

export const getMoviesfillAction = async () => {
    const response = await fetch(`https://moviesdatabase.p.rapidapi.com/titles?genre=Action&year=2025&limit=6`, {
        headers: {
            'x-rapidapi-key': 'f611fc71cfmsh5ae23a46857d3d5p17435bjsne8f2e70cfe53',
            'x-rapidapi-host': 'moviesdatabase.p.rapidapi.com'
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Fetching Movies failed');
    }

    return data;
};
export const getMoviesfillDrama = async () => {
    const response = await fetch(`https://moviesdatabase.p.rapidapi.com/titles?genre=Drama&year=2021&limit=6`, {
        headers: {
            'x-rapidapi-key': 'f611fc71cfmsh5ae23a46857d3d5p17435bjsne8f2e70cfe53',
            'x-rapidapi-host': 'moviesdatabase.p.rapidapi.com'
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Fetching Movies failed');
    }

    return data;
};

export const getMoviesfillComedy = async () => {
    const response = await fetch(`https://moviesdatabase.p.rapidapi.com/titles?genre=Comedy&year=2022&limit=6`, {
        headers: {
            'x-rapidapi-key': 'f611fc71cfmsh5ae23a46857d3d5p17435bjsne8f2e70cfe53',
            'x-rapidapi-host': 'moviesdatabase.p.rapidapi.com'
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Fetching Movies failed');
    }

    return data;
};

export const getBay = async (token, searchQuery) => {
    const response = await fetch(`${BASE_URL}/movies/getBay?q=${searchQuery}`, {
        headers: { 'Authorization': `Bearer ${token}` },
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Fetching user failed');
    }

    return data;
};



export const createProfile = async (token, profileData) => {
    const response = await fetch(`${BASE_URL}/user/profile/create`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`,
                   'Content-Type': 'application/json',},
        body: JSON.stringify(profileData),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Create profile failed');
    }

    return data;
};

/**
 * Update a user's data.
 * @param {string} token - JWT token for authorization
 * @param {string} id - ID of the user to update
 * @param {Object} updatedData - Fields to update (e.g. { name, surname })
 * @returns {Promise<Object>} - Updated user object
 * @throws {Error} - If the update fails
 */
export const patchUser = async (token, id, updatedData) => {


    const response = await fetch(`${BASE_URL}/user/profile/${id}/update`, {
        method: 'PATCH',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedData),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Updating user failed');
    }

    return data;
};

 export const getMovies = async (searchQuery) => {

     const url = `https://youtube.googleapis.com/youtube/v3/search?part=snippet&maxResults=5&order=viewCount&q=${encodeURIComponent(searchQuery)}&type=video&videoDuration=long&videoType=movie&key=${APIKEY}`;

     const response = await fetch(url);
     const data = await response.json();

     return data;

 }

export const getMovie = async (id) => {

    const url = `https://youtube.googleapis.com/youtube/v3/videos?part=snippet%2CcontentDetails%2Cstatistics&id=${id}&key=${APIKEY}`;

    const response = await fetch(url);
    const data = await response.json();

    return data;

}
/**
 * Create a new user.
 * @param firstname
 * @param lastname
 * @param {string} email - New user's email address
 * @param {string} password - New user's password
 * @returns {Promise<Object>} - Created user object
 * @throws {Error} - If creation fails
 */
export const createUser = async ( email, password, firstname, lastname) => {
    const response = await fetch(`${BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, firstname, lastname }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Create user failed');
    }

    return data;
};

export const regSocial = async (response) => {

    const resp = await fetch(`${BASE_URL}/auth/google`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ access_token: response.access_token }),
    });
    const data = await resp.json();

    return data
}

/**
 * Delete a user by ID.
 * @param {string} token - JWT token for authorization
 * @param {string} id - ID of the user to delete
 * @returns {Promise<boolean>} - True if deletion succeeds
 * @throws {Error} - If deletion fails
 */
export const deleteProfile = async (token, id) => {
    const response = await fetch(`${BASE_URL}/user/profile/${id}/delete`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
    });

    if (!response.ok) {
        const data = await response.json(); // Parse error message
        throw new Error(data.message || 'Delete user failed');
    }

    return true; // Indicate successful deletion
};

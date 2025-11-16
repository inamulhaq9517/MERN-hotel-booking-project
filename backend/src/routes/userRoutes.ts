import express from 'express';
import { registerUser, loginUser,getUserProfile, } from '../controllers/userController'; 
import { protectUser } from '../middleware/authMiddleware';

// Get the Router instance from Express
const router = express.Router();

// Define a route
// When a POST request is made to '/register', call the 'registerUser' function
router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protectUser, getUserProfile);


// Export the router
export default router;

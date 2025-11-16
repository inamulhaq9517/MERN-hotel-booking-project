import { Request, Response } from 'express';
// We do not need to import the 'IUser' interface here; importing the 'User' model is sufficient
import User from '../models/User'; 
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

// Function to generate a JWT token
const generateToken = (id: string) => {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error('JWT Secret not found!');
  }
  // 'id' is already a string
  return jwt.sign({ id }, jwtSecret, {
    expiresIn: '30d', // Token will be valid for 30 days
  });
};

// @desc    Register a new user
// @route   POST /api/users/register
// @access  Public
export const registerUser = async (req: Request, res: Response) => {
  try {
    // 1. Extract data from the request body
    const { username, email, password } = req.body;

    // 2. Check if the user already exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      // If user already exists, return an error
      return res.status(400).json({ message: 'This email is already in use' });
    }

    // 3. Create a new user
    // (FIX 1: Do not add :IUser type here)
    // Let TypeScript automatically infer the correct type
    const user = await User.create({
      username,
      email,
      password,
      // Since we did not specify 'role', it will take the default value 'user' from the schema
    });

    // 4. If the user is created successfully, send a response
    if (user) {
      res.status(201).json({
        _id: user._id, // It is correct to return ._id (ObjectId) in the response
        username: user.username,
        email: user.email,
        role: user.role,
        // (FIX 2: Use .id (string version) here, no need for ._id.toString())
        token: generateToken(user.id), 
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    // Improved error handling for safety
    let errorMessage = 'Server error';
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    res.status(500).json({ message: errorMessage });
  }
};

// @desc    Auth user & get token (Login)
// @route   POST /api/users/login
// @access  Public
export const loginUser = async (req: Request, res: Response) => {
  try {
    // 1. Extract email and password from the request
    const { email, password } = req.body;

    // 2. Find the user by email
    // We also 'select' the password.
    // If in the schema we had set 'select: false' for the password,
    // then we should use .select('+password') like this. It is optional here but a good practice.
    const user = await User.findOne({ email }).select('+password');

    // 3. Check if the user exists, then compare the password
    // 'user &&' checks whether the user exists
    // 'bcrypt.compare' compares the provided password with the hashed password in the database
    if (user && (await bcrypt.compare(password, user.password))) {
      // Password is correct!
      res.json({
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        token: generateToken(user.id), // Generate a new token and return
      });
    } else {
      // Either the user does not exist or the password is incorrect
      res.status(401).json({ message: 'Incorrect email or password' }); // 401 = Unauthorized
    }
  } catch (error) {
    let errorMessage = 'Server error';
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    res.status(500).json({ message: errorMessage });
  }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private (Protected)
export const getUserProfile = async (req: Request, res: Response) => {
  // After our 'protectUser' middleware runs,
  // the user's data will be available in 'req.user'.
  
  if (req.user) {
    res.json({
      _id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      role: req.user.role,
    });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};
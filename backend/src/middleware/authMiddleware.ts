import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { IUser } from '../models/User'; // Also import the IUser interface

// Middleware to check if the user is logged in
export const protectUser = async (req: Request, res: Response, next: NextFunction) => {
  let token;

  // 1. Look for the 'Authorization' header in the request
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // 2. Extract the token from 'Bearer <token>'
      token = req.headers.authorization.split(' ')[1];

      // 3. Verify the token and extract the user ID from it
      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
        throw new Error('JWT Secret not found!');
      }

      // Decode the token. The 'payload' will contain { id: '...' } as we set
      const decoded = jwt.verify(token, jwtSecret) as { id: string };

      // 4. Using that ID, find the user in the database
      // Fetch other details excluding the password
      // Attach the user to the req object here (through our types file)
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        return res.status(401).json({ message: 'User not found' });
      }

      // 5. If everything is fine, pass control to the next function (controller)
      next();

    } catch (error) {
      // If the token is invalid (e.g., expired), this error will occur
      console.error(error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  // 6. If there is no token, send an error
  if (!token) {
    res.status(401).json({ message: 'Not authorized, token not found' });
  }
};

// Middleware to check admin access
export const protectAdmin = (req: Request, res: Response, next: NextFunction) => {
  // 'req.user' will be set by the 'protectUser' middleware
  // In admin routes, use 'protectUser' first, then use this.
  
  if (req.user && req.user.role === 'admin') {
    // If a user exists and their role is 'admin', proceed to the next step
    next();
  } else {
    // Otherwise, send an error
    res.status(403).json({ message: 'Access denied. Only admins are allowed.' });
  }
};
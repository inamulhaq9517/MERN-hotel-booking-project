import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

// 1. TypeScript Interface (Defines the structure of the user data)
export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  role: 'user' | 'admin';
  createdAt: Date; // Added automatically through Mongoose timestamps
  updatedAt: Date; // Added automatically through Mongoose timestamps
}

// 2. Mongoose Schema (Defines the database rules)
const UserSchema: Schema = new Schema(
  {
    username: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true, // Ensures each user has a unique email
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['user', 'admin'], // Only allows 'user' or 'admin' values
      default: 'user', // Sets 'user' as the default role
    },
  },
  {
    timestamps: true, // Automatically adds 'createdAt' and 'updatedAt' fields
  }
);

// 3. Function to hash the password (for security)
// This function runs *before* saving a user document (pre 'save')
UserSchema.pre<IUser>('save', async function (next) {
  // 'this' refers to the current user document

  // Only hash the password if it’s new or has been modified
  if (!this.isModified('password')) {
    return next(); // Skip to the next middleware
  }

  // Hash the password
  try {
    const salt = await bcrypt.genSalt(10); // Generate a salt
    this.password = await bcrypt.hash(this.password, salt); // Hash and replace the password
    next();
  } catch (error) {
    // If an error occurs, pass the error message to the next middleware
    if (error instanceof Error) {
      return next(error);
    }
    return next(new Error('Password hashing failed'));
  }
});

// 4. Create and export the Mongoose model
export default mongoose.model<IUser>('User', UserSchema);

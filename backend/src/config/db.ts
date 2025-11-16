import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    // We retrieve MONGO_URI from our .env file
    const mongoUri = process.env.MONGO_URI;

    // We check whether the URI exists
    if (!mongoUri) {
      console.error('ERROR: MONGO_URI variable not found in .env file');
      process.exit(1); // Stop the app with an error
    }

    // We try to connect to the database
    await mongoose.connect(mongoUri);

    console.log('MongoDB database connected successfully...');

  } catch (err) {
    // If any error occurs
    console.error('MongoDB connection error:', err);
    process.exit(1); // Stop the app with an error
  }
};

export default connectDB;
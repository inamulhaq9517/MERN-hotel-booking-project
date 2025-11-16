import mongoose, { Schema, Document } from 'mongoose';

// 1. TypeScript Interface
export interface IBooking extends Document {
  user: mongoose.Schema.Types.ObjectId; // This references the 'User' model
  hotel: mongoose.Schema.Types.ObjectId; // This references the 'Hotel' model
  checkInDate: Date;
  checkOutDate: Date;
  numberOfRoomsBooked: number;
  createdAt: Date;
  updatedAt: Date;
}

// 2. Mongoose Schema
const BookingSchema: Schema = new Schema(
  {
    // 'user' field
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // The _id of a document in the 'User' collection
      required: true,
    },
    // 'hotel' field
    hotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hotel', // The _id of a document in the 'Hotel' collection
      required: true,
    },
    checkInDate: {
      type: Date,
      required: true,
    },
    checkOutDate: {
      type: Date,
      required: true,
    },
    numberOfRoomsBooked: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true, // createdAt, updatedAt
  }
);

// 3. Export the Model
export default mongoose.model<IBooking>('Booking', BookingSchema);
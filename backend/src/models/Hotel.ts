// src/models/Hotel.ts
import mongoose, { Schema, Document } from 'mongoose';

// 1. TypeScript Interface
export interface IHotel extends Document {
  name: string;
  city: string;
  pricePerNight: number;
  totalRooms: number;
  imageUrls: string[]; 
  availableFrom: Date; // <-- PUTHU LINE
  availableTo: Date;   // <-- PUTHU LINE
  createdAt: Date;
  updatedAt: Date;
}

// 2. Mongoose Schema
const HotelSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Hotel peyar kandippa thevai'],
    },
    city: {
      type: String,
      required: [true, 'City kandippa thevai'],
    },
    pricePerNight: {
      type: Number,
      required: [true, 'Oru naalaikku vaadagai kandippa thevai'],
    },
    totalRooms: {
      type: Number,
      required: [true, 'Mottha rooms evvalavu-nu kandippa thevai'],
    },
    imageUrls: {
      type: [String],
      required: [true, 'Hotel image kandippa thevai'],
    },
    
    // === PUTHU FIELDS INGA ===
    availableFrom: {
      type: Date,
      required: [true, 'Hotel eppolathil irunthu available-nu sollunga'],
    },
    availableTo: {
      type: Date,
      required: [true, 'Hotel eppo varaikkum available-nu sollunga'],
    },
    // =========================
  },
  {
    timestamps: true, 
  }
);

// 3. Model-a Export Pannu
export default mongoose.model<IHotel>('Hotel', HotelSchema);
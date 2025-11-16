// src/index.ts
import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import connectDB from './config/db';
import userRoutes from './routes/userRoutes';
import hotelRoutes from './routes/hotelRoutes';
import bookingRoutes from './routes/bookingRoutes';
import path from 'path'; // Intha import mukkiyam

// Initial setup
dotenv.config();
connectDB(); 

const app = express();
app.use(express.json()); // JSON data-va padikka

// === ITHU THAAN MUKKIYAMANA LINE ===
// '/uploads' enra URL-ku request vantha,
// 'process.cwd()' (athavathu namma 'hotel-booking-backend' folder)
// kulla irukkura 'uploads' folder-la irundhu antha file-a kaattu.
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
// ===================================

// --- Routes ---
app.use('/api/users', userRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/bookings', bookingRoutes);
        
// Test route
app.get('/api/test', (req: Request, res: Response) => {
  res.json({ message: 'Vanakkam! API nalla work aaguthu!' });
});

// Server-a start pannu
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server ${PORT} port-la run aagikittu irukku...`);
});
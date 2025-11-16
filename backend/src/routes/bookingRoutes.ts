import express from 'express';
import { createBooking, getMyBookings } from '../controllers/bookingController';
import { protectUser } from '../middleware/authMiddleware';

const router = express.Router();


router.post('/', protectUser, createBooking);


router.get('/mybookings', protectUser, getMyBookings);
export default router;
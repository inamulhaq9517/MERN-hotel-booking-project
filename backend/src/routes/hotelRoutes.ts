import express from 'express';
// CHANGE 1: Import the new controllers
import {
  addHotel,
  searchHotels,
  getAllHotels,
  getHotelById,
  deleteHotel,
  updateHotel,
} from '../controllers/hotelController';
import { protectUser, protectAdmin } from '../middleware/authMiddleware';
import upload from '../middleware/uploadMiddleware';

const router = express.Router();

// === PUBLIC ROUTES ===

// Search hotels (available)
router.get('/search', searchHotels);

// Get ALL hotels (for admin dashboard list)
// CHANGE 2: Add this new route
// Very important: Place this '/' below 'search'
router.get('/', getAllHotels);

router.get('/:id', getHotelById);

// === ADMIN ONLY ROUTES ===

// Add a new hotel
router.post('/', protectUser, protectAdmin, upload.array('images', 10), addHotel);

// Delete a hotel
// CHANGE 3: Add this new route
// ':id' is a dynamic parameter
router.delete('/:id', protectUser, protectAdmin, deleteHotel);

router.put('/:id', protectUser, protectAdmin, upload.array('images', 10), updateHotel);

export default router;
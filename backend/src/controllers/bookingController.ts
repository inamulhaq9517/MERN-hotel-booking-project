import { Request, Response } from 'express';
import Booking from '../models/Booking';
import Hotel from '../models/Hotel'; // Hotel model is also needed (to check totalRooms)

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private (User)
export const createBooking = async (req: Request, res: Response) => {
  try {
    // 1. Extract data from the request body
    const { hotelId, checkInDate, checkOutDate, numberOfRoomsBooked } = req.body;

    // 2. Get the logged-in user's ID (this comes from the 'protectUser' middleware)
    // Since we created the 'express.d.ts' file, data will be available on req.user
    const userId = req.user?._id; 

    if (!userId) {
      // If 'req.user' is missing, send an error
      return res.status(401).json({ message: 'User not authorized' });
    }
    
    // --- This is our project's CORE AVAILABILITY LOGIC ---

    // 3. Find the hotel (to know how many total rooms are available)
    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }

    // 4. For this hotel, find existing bookings in the given date range
    // We need to find "overlapping" bookings
    const overlappingBookings = await Booking.find({
      hotel: hotelId,
      // $lt = less than, $gt = greater than
      
      // An existing booking's check-in date should be before the new booking's check-out date
      checkInDate: { $lt: new Date(checkOutDate) },
      // An existing booking's check-out date should be after the new booking's check-in date
      checkOutDate: { $gt: new Date(checkInDate) },
    });

    // 5. Count how many rooms are already booked in the overlapping bookings
    const alreadyBookedRooms = overlappingBookings.reduce(
      (total, booking) => total + booking.numberOfRoomsBooked,
      0 // Initial total 0
    );

    // 6. Calculate available rooms
    const availableRooms = hotel.totalRooms - alreadyBookedRooms;

    // 7. Check if there are enough rooms
    // If the rooms requested by the user (numberOfRoomsBooked) exceed the available rooms...
    if (numberOfRoomsBooked > availableRooms) {
      return res.status(400).json({
        message: `Sorry, only ${availableRooms} rooms are available for these dates.`,
      });
    }

    // 8. If enough rooms are available (e.g., availableRooms = 5, user requested 2),
    //    create the new booking!
    const booking = await Booking.create({
      user: userId,
      hotel: hotelId,
      checkInDate: new Date(checkInDate),
      checkOutDate: new Date(checkOutDate),
      numberOfRoomsBooked,
    });

    res.status(201).json(booking);

  } catch (error) {
    let errorMessage = 'Server error';
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    res.status(500).json({ message: errorMessage });
  }
};

// @desc    Get logged in user's bookings
// @route   GET /api/bookings/mybookings
// @access  Private (User)
export const getMyBookings = async (req: Request, res: Response) => {
  try {
    // 1. Get the user ID from the 'protectUser' middleware
    const userId = req.user?._id;

    // 2. Search the 'Booking' collection in the database
    // Filter by the 'user' field
    const bookings = await Booking.find({ user: userId })
      .populate('hotel', 'name city pricePerNight') // Populate the 'hotel' field
      .sort({ createdAt: -1 }); // Sort so the newest bookings appear first

    // 3. Send the found bookings
    res.json(bookings);

  } catch (error) {
    let errorMessage = 'Server error';
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    res.status(500).json({ message: errorMessage });
  }
};
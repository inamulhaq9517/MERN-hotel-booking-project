// src/controllers/hotelController.ts
import { Request, Response } from 'express';
import Hotel from '../models/Hotel';
import Booking from '../models/Booking';

// @desc    Create a new hotel (Admin only)
export const addHotel = async (req: Request, res: Response) => {
  try {
    // 1. Puthu dates-a 'req.body'-la irundhu edukkirom
    const { name, city, pricePerNight, totalRooms, availableFrom, availableTo } = req.body;
    
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      return res.status(400).json({ message: 'Images kandippa thevai' });
    }

    // Filename-a mattum save panrom
    const imageUrls = files.map((file) => file.filename);

    // 2. 'Hotel.create'-ku antha puthu dates-ayum serthu anuppurom
    const hotel = await Hotel.create({
      name,
      city,
      pricePerNight: Number(pricePerNight),
      totalRooms: Number(totalRooms),
      imageUrls: imageUrls,
      availableFrom: new Date(availableFrom), // String-a Date object-a maathrom
      availableTo: new Date(availableTo),     // String-a Date object-a maathrom
    });

    res.status(201).json(hotel);
  } catch (error) {
    let errorMessage = 'Server error';
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    if (errorMessage.includes('validation')) {
      return res.status(400).json({ message: errorMessage });
    }
    res.status(500).json({ message: errorMessage });
  }
};

// @desc    Get all hotels
export const getAllHotels = async (req: Request, res: Response) => {
  try {
    const hotels = await Hotel.find({}).sort({ createdAt: -1 });
    res.json(hotels);
  } catch (error) {
    let errorMessage = 'Server error';
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    res.status(500).json({ message: errorMessage });
  }
};

// @desc    Get a single hotel by ID
export const getHotelById = async (req: Request, res: Response) => {
  try {
    const hotelId = req.params.id;
    const hotel = await Hotel.findById(hotelId);
    if (hotel) {
      res.json(hotel);
    } else {
      res.status(404).json({ message: 'Hotel kidaikkavillai' });
    }
  } catch (error) {
    let errorMessage = 'Server error';
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    res.status(500).json({ message: errorMessage });
  }
};

// @desc    Delete a hotel (Admin only)
export const deleteHotel = async (req: Request, res: Response) => {
  try {
    const hotelId = req.params.id;
    const hotel = await Hotel.findById(hotelId);
    if (hotel) {
      await Hotel.deleteOne({ _id: hotelId });
      // TODO: Intha hotel-kku irukkura bookings-ayum delete pannanum
      res.json({ message: 'Hotel vetrigarama delete pannappattathu' });
    } else {
      res.status(404).json({ message: 'Hotel kidaikkavillai' });
    }
  } catch (error) {
    let errorMessage = 'Server error';
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    res.status(500).json({ message: errorMessage });
  }
};

// @desc    Update a hotel (Admin only)
export const updateHotel = async (req: Request, res: Response) => {
  try {
    const hotelId = req.params.id;
    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel kidaikkavillai' });
    }

    const { name, city, pricePerNight, totalRooms, availableFrom, availableTo } = req.body;
    const files = req.files as Express.Multer.File[];
    let newImageUrls: string[] = [];

    if (files && files.length > 0) {
      newImageUrls = files.map((file) => file.filename);
    }

    hotel.name = name || hotel.name;
    hotel.city = city || hotel.city;
    hotel.pricePerNight = Number(pricePerNight) || hotel.pricePerNight;
    hotel.totalRooms = Number(totalRooms) || hotel.totalRooms;
    hotel.availableFrom = availableFrom ? new Date(availableFrom) : hotel.availableFrom;
    hotel.availableTo = availableTo ? new Date(availableTo) : hotel.availableTo;
    
    if (newImageUrls.length > 0) {
      hotel.imageUrls = [...hotel.imageUrls, ...newImageUrls];
    }

    const updatedHotel = await hotel.save();
    res.json(updatedHotel);
  } catch (error) {
    let errorMessage = 'Server error';
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    res.status(500).json({ message: errorMessage });
  }
};

// @desc    Search for available hotels (UNGA PUTHU LOGIC KERNAD)
export const searchHotels = async (req: Request, res: Response) => {
  try {
    const { city, checkIn, checkOut } = req.query;

    if (!checkIn || !checkOut) {
      return res.status(400).json({ message: 'Check-in and Check-out dates kandippa thevai' });
    }

    // User thedura dates
    const userCheckInDate = new Date(checkIn as string);
    const userCheckOutDate = new Date(checkOut as string);

    // --- 1. Muthal Filter: City and Availability Window ---
    const hotelQuery: any = {};
    if (city) {
      hotelQuery.city = new RegExp(city as string, 'i');
    }

    // User-oda search dates, antha hotel-oda "season"-kulla irukkanum
    // User check-in pannum pothu hotel available-a irukkanum
    hotelQuery.availableFrom = { $lte: userCheckInDate };
    // User check-out pannum pothum hotel available-a irukkanum
    hotelQuery.availableTo = { $gte: userCheckOutDate };

    // Intha criteria-la irukkura hotels-a mattum muthalla thedu
    const hotelsInWindow = await Hotel.find(hotelQuery);

    if (hotelsInWindow.length === 0) {
      return res.json([]); // Hotels kidaikkala-na, empty array anuppu
    }

    // --- 2. Rendaavathu Filter: Rooms Available-a irukka? ---
    
    // Antha hotels-ku mattum, overlapping bookings-a thedu
    const hotelIds = hotelsInWindow.map(hotel => hotel._id);

    const overlappingBookings = await Booking.find({
      hotel: { $in: hotelIds }, // Intha hotels-la mattum thedu
      checkInDate: { $lt: userCheckOutDate },
      checkOutDate: { $gt: userCheckInDate },
    });

    // Ovvoru hotel-layum ethana rooms book aagirukku-nu count pannu
    const bookedRoomsMap: Map<string, number> = new Map();
    for (const booking of overlappingBookings) {
      const hotelId = booking.hotel.toString();
      const roomsBooked = booking.numberOfRoomsBooked;
      const currentBookedCount = bookedRoomsMap.get(hotelId) || 0;
      bookedRoomsMap.set(hotelId, currentBookedCount + roomsBooked);
    }

    // Kadaisiya, hotels-a filter pannu
    const availableHotels = hotelsInWindow.filter((hotel) => {
      const totalRooms = hotel.totalRooms;
      const bookedRooms = bookedRoomsMap.get(hotel.id) || 0;
      const availableRooms = totalRooms - bookedRooms;
      return availableRooms > 0; // 0-a vida athigama rooms iruntha mattum kaattu
    });

    res.json(availableHotels);

  } catch (error) {
    let errorMessage = 'Server error';
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    res.status(500).json({ message: errorMessage });
  }
};
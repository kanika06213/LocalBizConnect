import { Router } from 'express';
  import { Booking } from '../models/Booking.js';
  import { Vendor } from '../models/Vendor.js';
  import { protect } from '../middleware/auth.js';

  const router = Router();

  router.post('/services/book', protect, async (req, res) => {
    const { vendorId, date, time, description } = req.body;
    if (!vendorId || !date || !time || !description) {
      return res.status(400).json({ message: 'vendorId, date, time and description are required' });
    }
    const booking = await Booking.create({
      userId: req.user.userId,
      vendorId,
      date,
      time,
      description,
      status: 'pending',
    });
    res.status(201).json(formatBooking(booking));
  });

  router.get('/services/my-bookings', protect, async (req, res) => {
    const bookings = await Booking.find({ userId: req.user.userId }).populate('vendorId');
    res.json(bookings.map(b => ({
      ...formatBooking(b),
      vendor: b.vendorId ? formatVendor(b.vendorId) : null,
    })));
  });

  router.patch('/services/bookings/:id/status', protect, async (req, res) => {
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: 'status is required' });
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(formatBooking(booking));
  });

  function formatBooking(b) {
    return {
      id: b._id,
      userId: b.userId,
      vendorId: b.vendorId._id || b.vendorId,
      date: b.date,
      time: b.time,
      description: b.description,
      status: b.status,
      createdAt: b.createdAt,
    };
  }

  function formatVendor(v) {
    return {
      id: v._id,
      name: v.name,
      category: v.category,
      description: v.description,
      rating: v.rating,
      reviewCount: v.reviewCount,
      imageUrl: v.imageUrl,
      location: v.location,
      priceRange: v.priceRange,
      isAvailable: v.isAvailable,
      tags: v.tags,
    };
  }

  export default router;
  
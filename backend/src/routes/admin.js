import { Router } from 'express';
import { Booking } from '../models/Booking.js';
import { Order } from '../models/Order.js';
import { User } from '../models/User.js';
import { protect, requireRole } from '../lib/auth.js';

const router = Router();

// All admin routes require admin role
const adminAuth = [protect, requireRole('admin')];

// ==================== BOOKINGS ====================

// Get all bookings (admin only)
router.get('/admin/bookings', adminAuth, async (req, res) => {
  const bookings = await Booking.find()
    .populate('userId', 'name email')
    .populate('vendorId', 'name')
    .sort({ createdAt: -1 });
  res.json(bookings.map(b => ({
    id: b._id,
    userId: b.userId?._id,
    userName: b.userId?.name,
    userEmail: b.userId?.email,
    vendorId: b.vendorId?._id,
    vendorName: b.vendorId?.name,
    date: b.date,
    time: b.time,
    description: b.description,
    status: b.status,
    createdAt: b.createdAt,
  })));
});

// Create booking for any user (admin only)
router.post('/admin/bookings', adminAuth, async (req, res) => {
  const { userId, vendorId, date, time, description } = req.body;
  if (!userId || !vendorId || !date || !time || !description) {
    return res.status(400).json({ message: 'userId, vendorId, date, time and description are required' });
  }
  const booking = await Booking.create({
    userId,
    vendorId,
    date,
    time,
    description,
    status: 'pending',
  });
  const populated = await Booking.findById(booking._id)
    .populate('userId', 'name email')
    .populate('vendorId', 'name');
  res.status(201).json({
    id: populated._id,
    userId: populated.userId?._id,
    userName: populated.userId?.name,
    userEmail: populated.userId?.email,
    vendorId: populated.vendorId?._id,
    vendorName: populated.vendorId?.name,
    date: populated.date,
    time: populated.time,
    description: populated.description,
    status: populated.status,
    createdAt: populated.createdAt,
  });
});

// Delete booking (admin only)
router.delete('/admin/bookings/:id', adminAuth, async (req, res) => {
  const booking = await Booking.findByIdAndDelete(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  res.json({ message: 'Booking deleted successfully' });
});

// Update booking status (admin only)
router.patch('/admin/bookings/:id', adminAuth, async (req, res) => {
  const { status, date, time, description } = req.body;
  const updateData = {};
  if (status) updateData.status = status;
  if (date) updateData.date = date;
  if (time) updateData.time = time;
  if (description) updateData.description = description;

  const booking = await Booking.findByIdAndUpdate(req.params.id, updateData, { new: true })
    .populate('userId', 'name email')
    .populate('vendorId', 'name');
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  res.json({
    id: booking._id,
    userId: booking.userId?._id,
    userName: booking.userId?.name,
    userEmail: booking.userId?.email,
    vendorId: booking.vendorId?._id,
    vendorName: booking.vendorId?.name,
    date: booking.date,
    time: booking.time,
    description: booking.description,
    status: booking.status,
    createdAt: booking.createdAt,
  });
});

// ==================== ORDERS ====================

// Get all orders (admin only)
router.get('/admin/orders', adminAuth, async (req, res) => {
  const orders = await Order.find()
    .populate('userId', 'name email')
    .sort({ createdAt: -1 });
  res.json(orders.map(o => ({
    id: o._id,
    userId: o.userId?._id,
    userName: o.userId?.name,
    userEmail: o.userId?.email,
    items: o.items,
    total: o.total,
    status: o.status,
    deliveryAddress: o.deliveryAddress,
    notes: o.notes,
    createdAt: o.createdAt,
  })));
});

// Create order for any user (admin only)
router.post('/admin/orders', adminAuth, async (req, res) => {
  const { userId, items, total, deliveryAddress, notes, status } = req.body;
  if (!userId || !items || !total || !deliveryAddress) {
    return res.status(400).json({ message: 'userId, items, total and deliveryAddress are required' });
  }
  const order = await Order.create({
    userId,
    items,
    total,
    status: status || 'placed',
    deliveryAddress,
    notes: notes || null,
  });
  const populated = await Order.findById(order._id).populate('userId', 'name email');
  res.status(201).json({
    id: populated._id,
    userId: populated.userId?._id,
    userName: populated.userId?.name,
    userEmail: populated.userId?.email,
    items: populated.items,
    total: populated.total,
    status: populated.status,
    deliveryAddress: populated.deliveryAddress,
    notes: populated.notes,
    createdAt: populated.createdAt,
  });
});

// Delete order (admin only)
router.delete('/admin/orders/:id', adminAuth, async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json({ message: 'Order deleted successfully' });
});

// Update order (admin only)
router.patch('/admin/orders/:id', adminAuth, async (req, res) => {
  const { status, deliveryAddress, notes } = req.body;
  const updateData = {};
  if (status) updateData.status = status;
  if (deliveryAddress) updateData.deliveryAddress = deliveryAddress;
  if (notes !== undefined) updateData.notes = notes;

  const order = await Order.findByIdAndUpdate(req.params.id, updateData, { new: true })
    .populate('userId', 'name email');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json({
    id: order._id,
    userId: order.userId?._id,
    userName: order.userId?.name,
    userEmail: order.userId?.email,
    items: order.items,
    total: order.total,
    status: order.status,
    deliveryAddress: order.deliveryAddress,
    notes: order.notes,
    createdAt: order.createdAt,
  });
});

// ==================== USERS ====================

// Get all users (admin only)
router.get('/admin/users', adminAuth, async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json(users.map(u => ({
    id: u._id,
    name: u.name,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt,
  })));
});

export default router;
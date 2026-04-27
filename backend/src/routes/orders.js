import { Router } from 'express';
  import { Order } from '../models/Order.js';
  import { CartItem } from '../models/CartItem.js';
  import { protect } from '../middleware/auth.js';

  const router = Router();

  router.post('/orders', protect, async (req, res) => {
    const { deliveryAddress, notes } = req.body;
    if (!deliveryAddress) return res.status(400).json({ message: 'deliveryAddress is required' });

    const cartItems = await CartItem.find({ userId: req.user.userId }).populate('productId');
    const items = cartItems
      .filter(i => i.productId)
      .map(i => ({
        productId: i.productId._id,
        productName: i.productId.name,
        quantity: i.quantity,
        price: i.productId.price,
      }));

    if (items.length === 0) return res.status(400).json({ message: 'Cart is empty' });

    const total = Math.round(items.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100) / 100;

    const order = await Order.create({
      userId: req.user.userId,
      items,
      total,
      status: 'placed',
      deliveryAddress,
      notes: notes || null,
    });

    await CartItem.deleteMany({ userId: req.user.userId });

    res.status(201).json(formatOrder(order));
  });

  router.get('/orders/my', protect, async (req, res) => {
    const orders = await Order.find({ userId: req.user.userId }).sort({ createdAt: 1 });
    res.json(orders.map(formatOrder));
  });

  function formatOrder(o) {
    return {
      id: o._id,
      userId: o.userId,
      items: o.items,
      total: o.total,
      status: o.status,
      deliveryAddress: o.deliveryAddress,
      createdAt: o.createdAt,
    };
  }

  export default router;
  
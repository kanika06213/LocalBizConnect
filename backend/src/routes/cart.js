import { Router } from 'express';
  import { CartItem } from '../models/CartItem.js';
  import { protect } from '../middleware/auth.js';

  const router = Router();

  async function getCartData(userId) {
    const cartItems = await CartItem.find({ userId }).populate('productId');
    const items = cartItems
      .filter(item => item.productId)
      .map(item => ({
        product: {
          id: item.productId._id,
          name: item.productId.name,
          price: item.productId.price,
          description: item.productId.description,
          imageUrl: item.productId.imageUrl,
          vendorId: item.productId.vendorId,
          category: item.productId.category,
          inStock: item.productId.inStock,
          unit: item.productId.unit,
        },
        quantity: item.quantity,
      }));
    const total = Math.round(items.reduce((sum, i) => sum + i.product.price * i.quantity, 0) * 100) / 100;
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    return { items, total, itemCount };
  }

  router.get('/cart', protect, async (req, res) => {
    const cart = await getCartData(req.user.userId);
    res.json(cart);
  });

  router.post('/cart/add', protect, async (req, res) => {
    const { productId, quantity = 1 } = req.body;
    if (!productId) return res.status(400).json({ message: 'productId is required' });
    const existing = await CartItem.findOne({ userId: req.user.userId, productId });
    if (existing) {
      existing.quantity += quantity;
      await existing.save();
    } else {
      await CartItem.create({ userId: req.user.userId, productId, quantity });
    }
    const cart = await getCartData(req.user.userId);
    res.json(cart);
  });

  router.delete('/cart/remove/:productId', protect, async (req, res) => {
    await CartItem.deleteOne({ userId: req.user.userId, productId: req.params.productId });
    const cart = await getCartData(req.user.userId);
    res.json(cart);
  });

  router.delete('/cart/clear', protect, async (req, res) => {
    await CartItem.deleteMany({ userId: req.user.userId });
    res.json({ message: 'Cart cleared' });
  });

  export default router;
  
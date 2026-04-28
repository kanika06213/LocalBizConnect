import { Router } from 'express';
import { isProductCategory } from '../middleware/categories.js';
import { requireRole, protect } from '../middleware/auth.js';
import { formatProduct } from '../middleware/formatters.js';
import { Product } from '../models/Product.js';
import { Vendor } from '../models/Vendor.js';

const router = Router();

router.get('/products/mine', protect, requireRole('vendor'), async (req, res) => {
  const vendor = await Vendor.findOne({ ownerUserId: req.user.userId });
  if (!vendor) {
    return res.json([]);
  }

  const products = await Product.find({ vendorId: vendor._id }).sort({ createdAt: -1 });
  res.json(products.map(formatProduct));
});

router.post('/products', protect, requireRole('vendor'), async (req, res) => {
  const vendor = await Vendor.findOne({ ownerUserId: req.user.userId });
  if (!vendor) {
    return res.status(400).json({ message: 'Create your vendor listing before adding products' });
  }

  if (!isProductCategory(vendor.category)) {
    return res.status(400).json({ message: 'This vendor listing is configured for services, not products' });
  }

  const payload = normalizeProductPayload(req.body);
  if (!payload.name || Number.isNaN(payload.price)) {
    return res.status(400).json({ message: 'name and a valid price are required' });
  }

  const product = await Product.create({
    ...payload,
    vendorId: vendor._id,
    category: vendor.category,
  });

  res.status(201).json(formatProduct(product));
});

router.get('/products', async (req, res) => {
  const { vendorId } = req.query;
  if (!vendorId) {
    return res.status(400).json({ message: 'vendorId is required' });
  }

  const products = await Product.find({ vendorId }).sort({ createdAt: -1 });
  res.json(products.map(formatProduct));
});

function normalizeProductPayload(body) {
  const parsedPrice = Number(body?.price);

  return {
    name: typeof body?.name === 'string' ? body.name.trim() : '',
    price: parsedPrice,
    description: typeof body?.description === 'string' ? body.description.trim() : '',
    imageUrl: typeof body?.imageUrl === 'string' ? body.imageUrl.trim() : '',
    inStock: body?.inStock ?? true,
    unit: typeof body?.unit === 'string' ? body.unit.trim() : '',
  };
}

export default router;
  

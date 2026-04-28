import { Router } from 'express';
import { CATEGORIES } from '../middleware/categories.js';
import { formatVendor } from '../middleware/formatters.js';
import { Vendor } from '../models/Vendor.js';

const router = Router();

router.get('/categories/summary', async (_req, res) => {
  const counts = await Vendor.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((count) => [count._id, count.count]));

  res.json(CATEGORIES.map((category) => ({
    ...category,
    vendorCount: countMap[category.category] || 0,
  })));
});

router.get('/categories/:category/vendors', async (req, res) => {
  const vendors = await Vendor.find({ category: req.params.category }).sort({ createdAt: -1 });
  res.json(vendors.map(formatVendor));
});

export default router;
  

import { Router } from 'express';
import { getCategoryMeta, getCategoryType } from '../middleware/categories.js';
import { requireRole, protect } from '../middleware/auth.js';
import { formatVendor } from '../middleware/formatters.js';
import { Product } from '../models/Product.js';
import { Vendor } from '../models/Vendor.js';

const router = Router();

router.get('/vendors/me', protect, requireRole('vendor'), async (req, res) => {
  const vendor = await Vendor.findOne({ ownerUserId: req.user.userId });
  if (!vendor) {
    return res.status(204).send();
  }

  res.json(formatVendor(vendor));
});

router.put('/vendors/me', protect, requireRole('vendor'), async (req, res) => {
  const payload = normalizeVendorPayload(req.body);

  if (!payload.name || !payload.category || !payload.description) {
    return res.status(400).json({ message: 'name, category and description are required' });
  }

  if (!getCategoryMeta(payload.category)) {
    return res.status(400).json({ message: 'Invalid vendor category' });
  }

  const existingVendor = await Vendor.findOne({ ownerUserId: req.user.userId });
  const previousCategory = existingVendor?.category;

  if (
    existingVendor &&
    getCategoryType(previousCategory) === 'product' &&
    getCategoryType(payload.category) === 'service'
  ) {
    const hasProducts = await Product.exists({ vendorId: existingVendor._id });
    if (hasProducts) {
      return res.status(400).json({
        message: 'Remove existing products before switching this listing to a service category',
      });
    }
  }

  if (existingVendor) {
    Object.assign(existingVendor, payload);
    await existingVendor.save();
    return res.json(formatVendor(existingVendor));
  }

  const vendor = await Vendor.create({
    ownerUserId: req.user.userId,
    ...payload,
  });
  res.status(201).json(formatVendor(vendor));
});

router.get('/vendors', async (req, res) => {
  const filter = req.query.category ? { category: req.query.category } : {};
  const vendors = await Vendor.find(filter).sort({ createdAt: -1 });
  res.json(vendors.map(formatVendor));
});

router.get('/vendors/:id', async (req, res) => {
  const vendor = await Vendor.findById(req.params.id);
  if (!vendor) {
    return res.status(404).json({ message: 'Vendor not found' });
  }

  res.json(formatVendor(vendor));
});

function normalizeVendorPayload(body) {
  return {
    name: typeof body?.name === 'string' ? body.name.trim() : '',
    category: typeof body?.category === 'string' ? body.category.trim().toLowerCase() : '',
    description: typeof body?.description === 'string' ? body.description.trim() : '',
    imageUrl: typeof body?.imageUrl === 'string' ? body.imageUrl.trim() : '',
    location: typeof body?.location === 'string' ? body.location.trim() : '',
    priceRange: typeof body?.priceRange === 'string' ? body.priceRange.trim() : '',
    isAvailable: body?.isAvailable ?? true,
    tags: normalizeTags(body?.tags),
  };
}

function normalizeTags(tags) {
  if (Array.isArray(tags)) {
    return tags
      .map((tag) => String(tag).trim())
      .filter(Boolean);
  }

  if (typeof tags === 'string') {
    return tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
}

export default router;
  

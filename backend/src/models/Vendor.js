import mongoose from 'mongoose';

  const vendorSchema = new mongoose.Schema({
    ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, sparse: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    rating: { type: Number, default: 4.0 },
    reviewCount: { type: Number, default: 0 },
    imageUrl: String,
    location: String,
    priceRange: String,
    isAvailable: { type: Boolean, default: true },
    tags: [String],
  }, { timestamps: true });

  export const Vendor = mongoose.model('Vendor', vendorSchema);
  

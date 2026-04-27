import mongoose from 'mongoose';

  const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    description: String,
    imageUrl: String,
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
    category: String,
    inStock: { type: Boolean, default: true },
    unit: String,
  }, { timestamps: true });

  export const Product = mongoose.model('Product', productSchema);
  
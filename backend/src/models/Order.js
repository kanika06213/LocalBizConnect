import mongoose from 'mongoose';

  const orderItemSchema = new mongoose.Schema({
    productId: mongoose.Schema.Types.ObjectId,
    productName: String,
    quantity: Number,
    price: Number,
  }, { _id: false });

  const orderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    total: { type: Number, required: true },
    status: { type: String, default: 'placed' },
    deliveryAddress: { type: String, required: true },
    notes: String,
  }, { timestamps: true });

  export const Order = mongoose.model('Order', orderSchema);
  
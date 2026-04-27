import mongoose from 'mongoose';

  const bookingSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, default: 'pending' },
  }, { timestamps: true });

  export const Booking = mongoose.model('Booking', bookingSchema);
  
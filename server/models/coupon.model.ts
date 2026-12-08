import mongoose, { PopulatedDoc, Types } from 'mongoose';
import { ICoupon, ICar, IUser } from '@gorent/shared';

interface ICouponDocument extends Omit<ICoupon, 'car' | 'user' | 'createdAt' | 'updatedAt'> {
  user: PopulatedDoc<IUser, Types.ObjectId>;
  car: PopulatedDoc<ICar, Types.ObjectId>;
  createdAt: Date;
  updatedAt: Date;
}

const couponSchema = new mongoose.Schema<ICouponDocument>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Car',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    code: {
      type: String,
      required: true,
    },
    discountPercent: {
      type: Number,
      required: true,
      min: [0, 'Discount percent must be at least 0'],
      max: [100, 'Discount percent must be at most 100'],
    },
    expiry: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const Coupon = mongoose.model<ICouponDocument>('Coupon', couponSchema);
export default Coupon;

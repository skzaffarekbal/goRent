import catchAsyncErrors from '../middlewares/catchAsyncErrors';
import Car from '../models/car.model';
import Coupon from '../models/coupon.model';
import { CouponInput } from '../types/coupon.types';
import APIFilters from '../utils/apiFilters';

export const getAllCoupons = catchAsyncErrors(
  async (carId?: string | null, page: number = 1, query: string = '') => {
    const resPerPage = 3;
    const apiFilter = new APIFilters(Coupon)
      .search(query)
      .filters(carId ? { car: carId } : {})
      .populate('car user');

    let coupons = await apiFilter.model;
    const totalCount = coupons.length;

    apiFilter.pagination(page, resPerPage);
    coupons = await apiFilter.model.clone();

    return { coupons, pagination: { totalCount, resPerPage } };
  },
);

export const createCoupon = catchAsyncErrors(async (couponInput: CouponInput, userId: string) => {
  const car = await Car.findById(couponInput.car);
  if (!car) throw new Error('Car not found');

  const coupon = await Coupon.create({ ...couponInput, user: userId });
  return coupon;
});

export const updateCoupon = catchAsyncErrors(async (couponInput: CouponInput, couponId: string) => {
  const coupon = await Coupon.findByIdAndUpdate(couponId, couponInput, { new: true });
  if (!coupon) throw new Error('Coupon not found');
  return coupon;
});

export const deleteCoupon = catchAsyncErrors(async (couponId: string) => {
  const coupon = await Coupon.findById(couponId);
  if (!coupon) throw new Error('Coupon not found');
  await coupon.deleteOne();
  return true;
});

export const getCoupon = catchAsyncErrors(async (couponCode: string, carId: string) => {
  const coupon = await Coupon.findOne({ code: couponCode, car: carId });
  if (!coupon) throw new Error('Coupon not found');

  const isCouponExpired = new Date(coupon.expiry) < new Date();
  if (isCouponExpired) throw new Error('Coupon has expired');

  return coupon;
});

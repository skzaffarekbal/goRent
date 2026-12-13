import { IUser } from '@gorent/shared';
import {
  createCoupon,
  deleteCoupon,
  getAllCoupons,
  getCoupon,
  updateCoupon,
} from '../../controllers/coupon.controller';
import { CouponInput } from '../../types/coupon.types';

export const couponResolvers = {
  Query: {
    getAllCoupons: async (
      _: any,
      { carId, page, query }: { carId?: string | null; page: number; query?: string },
    ) => getAllCoupons(carId, page, query),
    getCoupon: async (_: any, { couponCode, carId }: { couponCode: string; carId: string }) =>
      getCoupon(couponCode, carId),
  },
  Mutation: {
    createCoupon: async (
      _: any,
      { couponInput }: { couponInput: CouponInput },
      { user }: { user: IUser },
    ) => createCoupon(couponInput, user.id),
    updateCoupon: async (
      _: any,
      { couponInput, couponId }: { couponInput: CouponInput; couponId: string },
    ) => updateCoupon(couponInput, couponId),
    deleteCoupon: async (_: any, { couponId }: { couponId: string }) => deleteCoupon(couponId),
  },
};

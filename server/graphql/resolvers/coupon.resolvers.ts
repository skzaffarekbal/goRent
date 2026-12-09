import { IUser } from '@gorent/shared';
import {
  createCoupon,
  deleteCoupon,
  getAllCoupons,
  updateCoupon,
} from '../../controllers/coupon.controller';
import { CouponInput } from '../../types/coupon.types';

export const couponResolvers = {
  Query: {
    getAllCoupons: async (_: any, { carId, page }: { carId?: string | null; page: number }) =>
      getAllCoupons(carId, page),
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

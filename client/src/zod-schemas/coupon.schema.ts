import { z } from 'zod';

export const CreateCouponSchema = z.object({
  name: z
    .string({ required_error: 'Coupon Name is required' })
    .min(3, { message: 'Coupon Name must be at least 3 characters long' }),
  code: z
    .string({ required_error: 'Coupon Code is required' })
    .min(3, { message: 'Coupon Code must be at least 3 characters long' }),
  discountPercent: z.coerce
    .number({ required_error: 'Discount Percentage is required' })
    .min(1, { message: 'Discount Percentage must be at least 1%' })
    .max(100, { message: 'Discount Percentage must be at most 100%' }),
  expiry: z.date({ required_error: 'Expiry Date is required' }),
});

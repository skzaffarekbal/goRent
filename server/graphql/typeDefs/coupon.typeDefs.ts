import gql from 'graphql-tag';

export const couponTypeDefs = gql`
  type Coupon {
    id: ID
    user: User
    car: Car
    name: String
    code: String
    discountPercent: Int
    expiry: String
    createdAt: String
    updatedAt: String
  }

  type CouponResponse {
    coupons: [Coupon]
    pagination: Pagination
  }

  input CouponInput {
    name: String!
    code: String!
    discountPercent: Int!
    expiry: String!
    car: String
  }

  type Query {
    getAllCoupons(carId: String, page: Int, query: String): CouponResponse
    getCoupon(couponCode: String!, carId: String!): Coupon
  }

  type Mutation {
    createCoupon(couponInput: CouponInput!): Coupon
    updateCoupon(couponInput: CouponInput!, couponId: String!): Coupon
    deleteCoupon(couponId: String!): Boolean
  }
`;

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

  input CouponInput {
    name: String!
    code: String!
    discountPercent: Int!
    expiry: String!
    carId: String!
  }

  type Query {
    getAllCoupons(carId: String!): [Coupon]
  }

  type Mutation {
    createCoupon(couponInput: CouponInput!): Coupon
  }
`;

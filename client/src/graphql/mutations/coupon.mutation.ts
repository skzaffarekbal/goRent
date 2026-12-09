import gql from 'graphql-tag';

export const CREATE_COUPON_MUTATION = gql`
mutation CreateCoupon($couponInput: CouponInput!) {
  createCoupon(couponInput: $couponInput) {
    id
  }
}
`;

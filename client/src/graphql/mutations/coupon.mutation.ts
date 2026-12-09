import gql from 'graphql-tag';

export const CREATE_COUPON_MUTATION = gql`
mutation CreateCoupon($couponInput: CouponInput!) {
  createCoupon(couponInput: $couponInput) {
    id
  }
}
`;

export const UPDATE_COUPON_MUTATION = gql`
mutation UpdateCoupon($couponInput: CouponInput!, $couponId: String!) {
  updateCoupon(couponInput: $couponInput, couponId: $couponId) {
    id
  }
}
`;

export const DELETE_COUPON_MUTATION = gql`
mutation DeleteCoupon($couponId: String!) {
  deleteCoupon(couponId: $couponId)
}
`;

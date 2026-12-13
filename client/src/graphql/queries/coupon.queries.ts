import gql from 'graphql-tag';

export const GET_ALL_COUPONS = gql`
query GetAllCoupons($carId: String, $page: Int, $query: String) {
  getAllCoupons(carId: $carId , page: $page, query: $query) {
    pagination {
      totalCount
      resPerPage
    }
    coupons {
      id
      user {
        id
        email
        name
        avatar{
          url
        }
      }
      car {
        id
        name
        images{
          url
        }
      }
      name
      code
      discountPercent
      expiry
      createdAt
    }
  }
}
`;

export const GET_COUPON_DETAILS = gql`
query GetCoupon($couponCode: String!, $carId: String!) {
  getCoupon(couponCode: $couponCode, carId: $carId) {
    id
    name
    code
    discountPercent
    expiry
  }
}
`;

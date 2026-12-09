import gql from 'graphql-tag';

export const GET_ALL_COUPONS = gql`
query GetAllCoupons($carId: String, $page: Int) {
  getAllCoupons(carId: $carId , page: $page) {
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

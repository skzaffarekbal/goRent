import gql from 'graphql-tag';

export const GET_ALL_REVIEWS = gql`
query GetAllReviews($page: Int, $query: String) {
  getAllReviews(page: $page, query: $query) {
    pagination {
      totalCount
      resPerPage
    }
    reviews {
      id
      user {
        id
        name
        email
        avatar {
          public_id
          url
        }
      }
      car {
        name
        images {
          public_id
          url
        }
        id
      }
      rating
      comment
      createdAt
      updatedAt
    }
  }
}
`;

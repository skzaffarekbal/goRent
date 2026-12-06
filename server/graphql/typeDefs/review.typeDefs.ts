import gql from 'graphql-tag';

export const reviewTypeDefs = gql`
  type Review {
    id: ID
    user: User
    car: Car
    rating: Float
    comment: String
    createdAt: String
    updatedAt: String
  }

  type PaginatedReviews {
    reviews: [Review]
    pagination: Pagination
  }

  input ReviewInput {
    rating: Float!
    comment: String!
    car: ID!
  }

  type Query {
    getAllReviews(page: Int, query: String): PaginatedReviews
    canReview(canReviewCarId: ID): Boolean
  }

  type Mutation {
    createUpdateReview(reviewInput: ReviewInput!): Review
    deleteReview(reviewId: ID!): Boolean
  }
`;

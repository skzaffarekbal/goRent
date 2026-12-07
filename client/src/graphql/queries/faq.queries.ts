import gql from 'graphql-tag';

export const GET_ALL_FAQS = gql`
query GetAllFaqs($isActive: Boolean) {
  getAllFaqs(isActive: $isActive) {
    id
    user {
      name
      email
      avatar {
        public_id
        url
      }
      id
    }
    question
    answer
    isActive
    createdAt
    updatedAt
  }
}
`;

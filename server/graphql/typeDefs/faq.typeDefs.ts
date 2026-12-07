import gql from 'graphql-tag';

export const faqTypeDefs = gql`
  type FAQ {
    id: ID
    user: User
    question: String
    answer: String
    createdAt: String
    updatedAt: String
  }

  input FaqInput {
    question: String!
    answer: String!
  }

  type Query {
    getAllFaqs: [FAQ]
  }
`;

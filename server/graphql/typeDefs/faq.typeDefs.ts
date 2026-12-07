import gql from 'graphql-tag';

export const faqTypeDefs = gql`
  type FAQ {
    id: ID
    user: User
    question: String
    answer: String
    isActive: Boolean
    createdAt: String
    updatedAt: String
  }

  input FaqInput {
    question: String!
    answer: String!
    isActive: Boolean!
  }

  type Query {
    getAllFaqs(isActive: Boolean): [FAQ]
  }

  type Mutation {
    createFaq(faqInput: FaqInput!): FAQ
    updateFaq(faqId: String!, faqInput: FaqInput!): FAQ
    deleteFaq(faqId: String!): Boolean
  }
`;

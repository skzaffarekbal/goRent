import gql from 'graphql-tag';

export const CREATE_FAQ_MUTATION = gql`
mutation CreateFaq($faqInput: FaqInput!) {
  createFaq(faqInput: $faqInput) {
    id
  }
}
`;

export const UPDATE_FAQ_MUTATION = gql`
mutation UpdateFaq($faqId: String!, $faqInput: FaqInput!) {
  updateFaq(faqId: $faqId, faqInput: $faqInput) {
    id
  }
}
`;

export const DELETE_FAQ_MUTATION = gql`
mutation DeleteFaq($faqId: String!) {
  deleteFaq(faqId: $faqId)
}
`;

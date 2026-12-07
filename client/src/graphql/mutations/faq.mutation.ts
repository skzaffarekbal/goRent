import gql from 'graphql-tag';

export const CREATE_FAQ_MUTATION = gql`
mutation CreateFaq($faqInput: FaqInput!) {
  createFaq(faqInput: $faqInput) {
    id
  }
}
`;

import gql from 'graphql-tag';

export const GET_ALL_USERS = gql`
  query GetAllUsers($page: Int, $query: String) {
    getAllUsers(page: $page, query: $query) {
      users {
        id
        name
        email
        phone
        role
        avatar {
          public_id
          url
        }
        createdAt
        updatedAt
      }
      pagination {
        totalCount
        resPerPage
      }
    }
  }
`;

export const CURRENT_USER = gql`
  query CurrentUser {
    me {
      id
      name
      email
      phone
      role
      avatar {
        public_id
        url
      }
      createdAt
      updatedAt
    }
  }
`;

export const LOGOUT = gql`
  query Logout {
    logout
  }
`;

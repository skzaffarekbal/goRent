import gql from 'graphql-tag';

export const userTypeDefs = gql`
  type Avatar {
    public_id: String
    url: String
  }

  type User {
    id: ID!
    name: String!
    email: String!
    phone: String!
    role: [String]
    avatar: Avatar
    createdAt: String!
    updatedAt: String!
  }

  type PaginatedUsers {
    users: [User]
    pagination: Pagination
  }

  input UserInput {
    name: String!
    email: String!
    password: String!
    phone: String!
  }

  input UpdateUserInput {
    name: String!
    email: String!
    phone: String!
    role: [String]
  }

  type Query {
    getAllUsers(page: Int, query: String): PaginatedUsers
    me: User
    logout: Boolean
  }

  type Mutation {
    registerUser(userInput: UserInput!): User
    login(email: String!, password: String!): User
    updateUserProfile(userInput: UpdateUserInput!): Boolean
    updatePassword(oldPassword: String!, newPassword: String!): Boolean
    uploadUserAvatar(avatar: String!): Boolean
    forgetPassword(email: String!): Boolean
    resetPassword(token: String!, password: String!, confirmPassword: String!): Boolean
    updateUser(userId: String!, userInput: UpdateUserInput!): Boolean
    deleteUser(userId: String!): Boolean
  }
`;

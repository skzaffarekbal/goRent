import { gql } from '@apollo/client';

export const NEW_CAR_MUTATION = gql`
  mutation createCar($carInput: CarInput!) {
    createCar(carInput: $carInput) {
      id
    }
  }
`;

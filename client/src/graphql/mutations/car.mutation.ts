import { gql } from '@apollo/client';

export const NEW_CAR_MUTATION = gql`
  mutation createCar($carInput: CarInput!) {
    createCar(carInput: $carInput) {
      id
    }
  }
`;

export const UPDATE_CAR_MUTATION = gql`
  mutation updateCar($carId: ID!, $carInput: CarInput!) {
    updateCar(carId: $carId, carInput: $carInput)
  }
`;

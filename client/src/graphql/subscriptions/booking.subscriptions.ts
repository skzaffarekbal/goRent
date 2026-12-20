import { gql } from '@apollo/client';

export const NEW_BOOKING_SUBSCRIPTION = gql`
subscription Subscription {
  newBookingAlert {
    amount
    car
    message
  }
}`;

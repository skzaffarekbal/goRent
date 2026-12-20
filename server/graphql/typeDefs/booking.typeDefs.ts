import gql from 'graphql-tag';

export const bookingTypeDefs = gql`
  type Customer {
    name: String!
    phone: String!
    email: String!
  }

  type BookingAmount {
    rent: Float!
    discount: Float!
    tax: Float!
    total: Float!
  }

  type PaymentInfo {
    id: String
    status: String
    method: String
  }

  type Booking {
    id: ID!
    car: Car
    user: User
    startDate: String!
    endDate: String!
    customer: Customer!
    amount: BookingAmount!
    daysOfRent: Int!
    rentPerDay: Float!
    paymentInfo: PaymentInfo
    additionalNote: String!
    createdAt: String!
    updatedAt: String!
  }

  type PaginatedBookings {
    bookings: [Booking]
    pagination: Pagination
  }

  type CurrentUserBookings {
    bookings: [Booking]
    totalBookings: Int
    totalUnpaidBookings: Int
    totalAmount: Float
    pagination: Pagination
  }

  type SalesData {
    date: String
    sales: Float
    bookings: Int
  }

  type DashBoardStats {
    sales: [SalesData]
    totalSales: Float
    totalBookings: Int
    totalPaidCash: Float
    totalPaidCashBookings: Int
    totalPaidCard: Float
    totalPaidCardBookings: Int
    totalCancelledAmount: Float
    totalCancelledBookings: Int
    totalPendingAmount: Float
    totalPendingBookings: Int
  }

  type NewBookingAlert {
    message: String!
    car: String!
    amount: Float!
  }

  input CustomerInput {
    name: String!
    phone: String!
    email: String!
  }

  input BookingAmountInput {
    rent: Float!
    discount: Float!
    tax: Float!
    total: Float!
  }

  input BookingInput {
    car: ID!
    startDate: String!
    endDate: String!
    customer: CustomerInput!
    amount: BookingAmountInput!
    daysOfRent: Int!
    rentPerDay: Float!
    additionalNote: String!
  }

  input PaymentInfoInput {
    id: String
    status: String
    method: String
  }

  input UpdateBookingInput {
    paymentInfo: PaymentInfoInput
  }

  type Subscription {
    newBookingAlert: NewBookingAlert
  }

  type Query {
    getAllBookings(page: Int, query: String): PaginatedBookings
    getBookingById(bookingId: String!): Booking!
    getCarBookedDates(carId: String): [String]!
    myBookings(page: Int, query: String): CurrentUserBookings
    getDashboardStats(startDate: String, endDate: String): DashBoardStats
  }

  type Mutation {
    createBooking(bookingInput: BookingInput!): Booking!
    updateBooking(bookingId: String!, bookingInput: UpdateBookingInput!): Boolean
    deleteBooking(bookingId: String!): Boolean
  }
`;

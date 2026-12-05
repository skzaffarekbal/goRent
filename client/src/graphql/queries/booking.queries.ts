import { gql } from '@apollo/client';

export const GET_ALL_BOOKINGS = gql`
query GetAllBookings($page: Int, $query: String) {
  getAllBookings(page: $page, query: $query) {
    bookings {
      id
      car {
        id
        name
      }
      user {
        id
        email
        name
        avatar {
          public_id
          url
        }
      }
      startDate
      endDate
      amount {
        rent
        discount
        tax
        total
      }
      daysOfRent
      rentPerDay
      paymentInfo {
        status
        method
        id
      }
      additionalNote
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

export const GET_BOOKING_BY_ID = gql`
query GetBookingById($bookingId: String!) {
  getBookingById(bookingId: $bookingId) {
    id
    additionalNote
    amount {
      discount
      rent
      tax
      total
    }
    car {
      id
      name
      images {
        public_id
        url
      }
    }
    customer {
      email
      name
      phone
    }
    daysOfRent
    paymentInfo {
      id
      method
      status
    }
    rentPerDay
    startDate
    endDate
    # user {
    #   id
    #   name
    #   phone
    # }
    createdAt
    updatedAt
  }
}
`;

export const GET_MY_BOOKINGS = gql`
query MyBookings($page: Int, $query: String) {
  myBookings(page: $page, query: $query) {
    bookings {
      amount {
        total
      }
      car {
        id
        name
        images {
          public_id
          url
        }
      }
      startDate
      endDate
      id
      paymentInfo {
        status
      }
      createdAt
    }
    totalUnpaidBookings
    totalBookings
    totalAmount
    pagination {
      resPerPage
      totalCount
    }
  }
}`;

export const GET_DASHBOARD_STATS = gql`
query GetDashboardStats($startDate: String!, $endDate: String!) {
  getDashboardStats(startDate: $startDate, endDate: $endDate) {
    sales {
      date
      sales
      bookings
    }
    totalSales
    totalBookings
    totalPaidCash
    totalPaidCashBookings
    totalPaidCard
    totalPaidCardBookings
    totalCancelledAmount
    totalCancelledBookings
    totalPendingAmount
    totalPendingBookings
  }
}`;

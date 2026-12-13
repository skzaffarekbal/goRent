import { allow, and, rule, shield } from 'graphql-shield';

const isAuthenticated = rule({ cache: 'contextual' })(async (parent, args, context, info) => {
  return context.user !== null && context.user !== undefined;
});

const isAdmin = rule({ cache: 'contextual' })(async (parent, args, context, info) => {
  return context.user.role.includes('admin');
});

export const permissions = shield(
  {
    Query: {
      // Booking related
      getAllBookings: isAuthenticated,
      getBookingById: isAuthenticated,
      getDashboardStats: and(isAuthenticated, isAdmin),
      myBookings: isAuthenticated,
      // User related
      getAllUsers: and(isAuthenticated, isAdmin),
      me: isAuthenticated,
      logout: isAuthenticated,
      // Coupon related
      getAllCoupons: and(isAuthenticated, isAdmin),
      getCoupon: isAuthenticated,
      // FAQ related
      getAllFaqs: allow,
      // Review related
      getAllReviews: and(isAuthenticated, isAdmin),
      canReview: isAuthenticated,
    },
    Mutation: {
      // Booking related
      createBooking: isAuthenticated,
      updateBooking: isAuthenticated,
      deleteBooking: and(isAuthenticated, isAdmin),
      // Car Related
      createCar: and(isAuthenticated, isAdmin),
      updateCar: and(isAuthenticated, isAdmin),
      deleteCarImage: and(isAuthenticated, isAdmin),
      deleteCar: and(isAuthenticated, isAdmin),
      // Auth related
      registerUser: allow,
      login: allow,
      forgetPassword: allow,
      // User related
      updateUserProfile: isAuthenticated,
      updatePassword: isAuthenticated,
      uploadUserAvatar: isAuthenticated,
      resetPassword: isAuthenticated,
      updateUser: and(isAuthenticated, isAdmin),
      deleteUser: and(isAuthenticated, isAdmin),
      // Coupon related
      createCoupon: and(isAuthenticated, isAdmin),
      updateCoupon: and(isAuthenticated, isAdmin),
      deleteCoupon: and(isAuthenticated, isAdmin),
      // FAQ related
      createFaq: and(isAuthenticated, isAdmin),
      updateFaq: and(isAuthenticated, isAdmin),
      deleteFaq: and(isAuthenticated, isAdmin),
      // Payment related
      stripeCheckoutSession: isAuthenticated,
      // Review related
      createUpdateReview: isAuthenticated,
      deleteReview: and(isAuthenticated, isAdmin),
    },
  },
  { debug: true },
);

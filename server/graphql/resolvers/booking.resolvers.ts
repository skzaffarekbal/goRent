import { IUser } from '@gorent/shared';
import {
  createBooking,
  deleteBooking,
  getAllBookings,
  getBookingById,
  getCarBookedDates,
  getDashboardStats,
  myBookings,
  updateBooking,
} from '../../controllers/booking.controller';
import { BookingInput } from '../../types/booking.types';
import { pubsub } from '../../apollo/pubsub';

export const bookingResolvers = {
  Subscription: {
    newBookingAlert: {
      subscribe: () => pubsub.asyncIterableIterator('NEW_BOOKING'),
    },
  },
  Query: {
    getAllBookings: (_: any, { page, query }: { page: number; query: string }) =>
      getAllBookings(page, query),
    getBookingById: (_: any, { bookingId }: { bookingId: string }, { user }: { user: IUser }) =>
      getBookingById(bookingId, user),
    getCarBookedDates: (_: any, { carId }: { carId: string }) => getCarBookedDates(carId),
    myBookings: (
      _: any,
      { page, query }: { page: number; query: string },
      { user }: { user: IUser },
    ) => {
      const filters = { user: user.id };
      return myBookings(page, filters, query);
    },
    getDashboardStats: (_: any, { startDate, endDate }: { startDate: Date; endDate: Date }) =>
      getDashboardStats(startDate, endDate),
  },
  Mutation: {
    createBooking: (
      _: any,
      { bookingInput }: { bookingInput: BookingInput },
      { user }: { user: IUser },
    ) => createBooking(bookingInput, user.id),
    updateBooking: (
      _: any,
      { bookingId, bookingInput }: { bookingId: string; bookingInput: Partial<BookingInput> },
      { user }: { user: IUser },
    ) => updateBooking(bookingId, bookingInput, user),
    deleteBooking: (_: any, { bookingId }: { bookingId: string }, context: any) =>
      deleteBooking(bookingId),
  },
};

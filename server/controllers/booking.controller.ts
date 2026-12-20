import { IBooking, IUser } from '@gorent/shared';
import catchAsyncErrors from '../middlewares/catchAsyncErrors';
import Booking from '../models/booking.model';
import { BookingInput } from '../types/booking.types';
import APIFilters from '../utils/apiFilters';
import { pubsub } from '../apollo/pubsub';

export const getAllBookings = catchAsyncErrors(async (page: string | number, query: string) => {
  const resPerPage = 3;
  const apiFilter = new APIFilters(Booking).search(query).populate('car user');

  let bookings = await apiFilter.model;
  const totalCount = bookings.length;

  apiFilter.pagination(page, resPerPage);
  bookings = await apiFilter.model.clone();

  return { bookings, pagination: { totalCount, resPerPage } };
});

export const createBooking = catchAsyncErrors(async (bookingInput: any, userId: string) => {
  const newBooking = await Booking.create({ ...bookingInput, user: userId });
  await newBooking.populate('car');
  pubsub.publish('NEW_BOOKING', {
    newBookingAlert: {
      message: 'Booking created',
      car: (newBooking?.car as { name?: string })?.name,
      amount: newBooking?.amount?.total,
    },
  });
  return newBooking;
});

export const getBookingById = catchAsyncErrors(async (bookingId: string, user: IUser) => {
  const booking = await Booking.findById(bookingId).populate('car');

  if (!booking) {
    throw new Error('Booking not found');
  }

  // throw error if user is not the owner of the booking and not an admin
  if (!user.role?.includes('admin') && booking.user.toString() !== user.id) {
    throw new Error('Unauthorized to access this booking');
  }

  return booking;
});

export const updateBooking = catchAsyncErrors(
  async (bookingId: string, bookingInput: Partial<BookingInput>, user: IUser) => {
    const booking = await Booking.findById(bookingId).populate('car');

    if (!booking) {
      throw new Error('Booking not found');
    }

    // throw error if user is not the owner of the booking and not an admin
    if (!user.role?.includes('admin') && booking.user.toString() !== user.id) {
      throw new Error('Unauthorized to access this booking');
    }

    await booking.set(bookingInput).save();

    return true;
  },
);

export const deleteBooking = catchAsyncErrors(async (bookingId: string) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new Error('Booking not found');

  await booking?.deleteOne();
  return true;
});

export const getCarBookedDates = catchAsyncErrors(async (carId: string) => {
  const bookings = await Booking.find({
    car: carId,
    'paymentInfo.status': {
      $ne: 'cancelled',
    },
  });

  const bookingDates = bookings.flatMap((booking) => {
    const startDate = new Date(booking.startDate);
    const endDate = new Date(booking.endDate);

    const dates: Date[] = [];

    for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
      dates.push(new Date(date));
    }

    return dates;
  });

  return bookingDates;
});

export const myBookings = catchAsyncErrors(async (page: number, filters: any, query: string) => {
  const resPerPage = 2;

  const apiFilters = new APIFilters(Booking).filters(filters).populate('car');
  let bookings = await apiFilters.model;

  const totalAmount = bookings?.reduce(
    (acc: number, booking: IBooking) => acc + booking.amount.total,
    0,
  );
  const totalBookings = bookings.length;
  const totalUnpaidBookings = bookings?.filter(
    (booking: IBooking) => booking.paymentInfo.status !== 'paid',
  ).length;

  apiFilters.search(query);
  bookings = await apiFilters.model.clone();
  let totalCount = bookings?.length;

  apiFilters.pagination(page, resPerPage);
  bookings = await apiFilters.model.clone();

  return {
    bookings,
    totalBookings,
    totalUnpaidBookings,
    totalAmount,
    pagination: { resPerPage, totalCount },
  };
});

const getSalesData = async (startDate: Date, endDate: Date) => {
  const salesData = await Booking.aggregate([
    {
      // Stage 1: Filter Results
      $match: {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate),
        },
      },
    },
    {
      // Stage 2: Filter Results
      $facet: {
        salesData: [
          // Case-1: Group by date and get total sales & booking
          {
            $group: {
              _id: {
                date: {
                  $dateToString: {
                    format: '%Y-%m-%d',
                    date: '$createdAt',
                  },
                },
              },
              totalSales: {
                $sum: '$amount.total',
              },
              numOfBookings: {
                $sum: 1,
              },
            },
          },
        ],
        pendingCashData: [
          {
            $match: { 'paymentInfo.status': 'pending' },
          },
          {
            $group: {
              _id: null,
              totalPendingCash: {
                $sum: '$amount.total',
              },
              totalPendingCashCount: { $sum: 1 },
            },
          },
        ],
        cancelledCashData: [
          {
            $match: { 'paymentInfo.status': 'cancelled' },
          },
          {
            $group: {
              _id: null,
              totalCancelledCash: {
                $sum: '$amount.total',
              },
              totalCancelledCashCount: { $sum: 1 },
            },
          },
        ],
        paidCashData: [
          {
            $match: { 'paymentInfo.status': 'paid', 'paymentInfo.method': 'cash' },
          },
          {
            $group: {
              _id: null,
              totalPaidCash: {
                $sum: '$amount.total',
              },
              totalPaidCashCount: { $sum: 1 },
            },
          },
        ],
        paidCardData: [
          {
            $match: { 'paymentInfo.status': 'paid', 'paymentInfo.method': 'card' },
          },
          {
            $group: {
              _id: null,
              totalPaidCard: {
                $sum: '$amount.total',
              },
              totalPaidCardCount: { $sum: 1 },
            },
          },
        ],
      },
    },
  ]);

  const {
    salesData: salesDataResult = [],
    pendingCashData: pendingCashResult = [],
    cancelledCashData: cancelledCashResult = [],
    paidCashData: paidCashResult = [],
    paidCardData: paidCardResult = [],
  } = salesData[0];

  const salesMap = new Map();
  let totalSales = 0;
  let totalBookings = 0;

  salesDataResult.forEach((data: any) => {
    const date = data?._id?.date;
    const sales = data?.totalSales || 0;
    const bookings = data?.numOfBookings || 0;

    salesMap.set(date, { sales, bookings });
    totalSales += sales;
    totalBookings += bookings;
  });

  let currentDate = new Date(startDate);
  const finalSalesData = [];
  while (currentDate <= endDate) {
    const date = currentDate.toISOString().split('T')[0];
    const data = salesMap.get(date);
    finalSalesData.push({
      date,
      sales: data?.sales || 0,
      bookings: data?.bookings || 0,
    });
    currentDate.setDate(currentDate.getDate() + 1);
  }

  const { totalPaidCash = 0, totalPaidCashCount: totalPaidCashBookings = 0 } =
    paidCashResult[0] || {};
  const { totalPaidCard = 0, totalPaidCardCount: totalPaidCardBookings = 0 } =
    paidCardResult[0] || {};
  const {
    totalCancelledCash: totalCancelledAmount = 0,
    totalCancelledCashCount: totalCancelledBookings = 0,
  } = cancelledCashResult[0] || {};
  const {
    totalPendingCash: totalPendingAmount = 0,
    totalPendingCashCount: totalPendingBookings = 0,
  } = pendingCashResult[0] || {};

  return {
    salesData: finalSalesData,
    totalSales,
    totalBookings,
    totalPaidCash,
    totalPaidCashBookings,
    totalPaidCard,
    totalPaidCardBookings,
    totalCancelledAmount,
    totalCancelledBookings,
    totalPendingAmount,
    totalPendingBookings,
  };
};

export const getDashboardStats = catchAsyncErrors(async (startDate: Date, endDate: Date) => {
  startDate = new Date(startDate);
  endDate = new Date(endDate);

  startDate.setUTCHours(0, 0, 0, 0);
  endDate.setUTCHours(23, 59, 59, 999);

  const {
    salesData,
    totalSales,
    totalBookings,
    totalPaidCash,
    totalPaidCashBookings,
    totalPaidCard,
    totalPaidCardBookings,
    totalCancelledAmount,
    totalCancelledBookings,
    totalPendingAmount,
    totalPendingBookings,
  } = await getSalesData(startDate, endDate);

  return {
    sales: salesData,
    totalSales,
    totalBookings,
    totalPaidCash,
    totalPaidCashBookings,
    totalPaidCard,
    totalPaidCardBookings,
    totalCancelledAmount,
    totalCancelledBookings,
    totalPendingAmount,
    totalPendingBookings,
  };
});

import catchAsyncErrors from '../middlewares/catchAsyncErrors';
import { ReviewInput } from '../types/review.types';
import Review from '../models/review.model';
import Car from '../models/car.model';
import Booking from '../models/booking.model';
import APIFilters from '../utils/apiFilters';

export const getAllReviews = catchAsyncErrors(async (page: string | number, query: string) => {
  const resPerPage = 3;
  const apiFilter = new APIFilters(Review).filters({ car: query }).populate('car user');

  let reviews = await apiFilter.model;
  const totalCount = reviews.length;

  apiFilter.pagination(page, resPerPage);
  reviews = await apiFilter.model.clone();

  return { reviews, pagination: { totalCount, resPerPage } };
});

export const createUpdateReview = catchAsyncErrors(
  async (reviewInput: ReviewInput, userId: string) => {
    const isReviewed = await Review.findOne({ user: userId, car: reviewInput.car });

    let review = null;
    if (isReviewed) {
      review = await Review.findByIdAndUpdate(isReviewed?.id, reviewInput, { new: true });
    } else {
      review = await Review.create({ user: userId, ...reviewInput });

      await Car.findByIdAndUpdate(reviewInput.car, {
        $push: { reviews: review?._id },
      });
    }

    return review;
  },
);

export const canReview = catchAsyncErrors(async (canReviewCarId: string, userId: string) => {
  const booking = await Booking.findOne({
    user: userId,
    car: canReviewCarId,
    'paymentInfo.status': 'paid',
  });

  return !!booking;
});

export const deleteReview = catchAsyncErrors(async (reviewId: string) => {
  const review = await Review.findById(reviewId).populate('car');
  if (!review) throw new Error('Review not found');

  const carId = review?.car?.id;
  await Car.findByIdAndUpdate(carId, {
    $pull: { reviews: reviewId },
  });

  await review?.deleteOne();
  return true;
});

import catchAsyncErrors from '../middlewares/catchAsyncErrors';
import FAQ from '../models/faq.model';
import { FaqInput } from '../types/faq.types';

export const getAllFaqs = catchAsyncErrors(async () => {
  const faqs = await FAQ.find().populate('user');
  return faqs;
});

export const createFaq = catchAsyncErrors(async (faqInput: FaqInput, userId: string) => {
  const faq = await FAQ.create({ ...faqInput, user: userId });
  return faq;
});

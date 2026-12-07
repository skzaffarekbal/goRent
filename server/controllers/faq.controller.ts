import catchAsyncErrors from '../middlewares/catchAsyncErrors';
import FAQ from '../models/faq.model';
import { FaqInput } from '../types/faq.types';

export const getAllFaqs = catchAsyncErrors(async (isActive?: boolean) => {
  const faqs = await FAQ.find(isActive ? { isActive } : {}).populate('user');
  return faqs;
});

export const createFaq = catchAsyncErrors(async (faqInput: FaqInput, userId: string) => {
  const faq = await FAQ.create({ ...faqInput, user: userId });
  return faq;
});

export const updateFaq = catchAsyncErrors(async (faqId: string, faqInput: FaqInput) => {
  const faq = await FAQ.findByIdAndUpdate(faqId, faqInput, { new: true });
  if (!faq) {
    throw new Error('FAQ not found');
  }
  return faq;
});

export const deleteFaq = catchAsyncErrors(async (faqId: string) => {
  const faq = await FAQ.findById(faqId);
  if (!faq) {
    throw new Error('FAQ not found');
  }
  await faq.deleteOne();
  return true;
});

import catchAsyncErrors from '../middlewares/catchAsyncErrors';
import FAQ from '../models/faq.model';

export const getAllFaqs = catchAsyncErrors(async () => {
  const faqs = await FAQ.find();
  return faqs;
});

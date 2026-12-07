import { IUser } from '@gorent/shared';
import { createFaq, deleteFaq, getAllFaqs, updateFaq } from '../../controllers/faq.controller';
import { FaqInput } from '../../types/faq.types';

export const faqResolver = {
  Query: {
    getAllFaqs: (_: any, { isActive }: { isActive?: boolean }) => getAllFaqs(isActive),
  },
  Mutation: {
    createFaq: async (_: any, { faqInput }: { faqInput: FaqInput }, { user }: { user: IUser }) =>
      createFaq(faqInput, user?.id),
    updateFaq: async (_: any, { faqId, faqInput }: { faqId: string; faqInput: FaqInput }) =>
      updateFaq(faqId, faqInput),
    deleteFaq: async (_: any, { faqId }: { faqId: string }) => deleteFaq(faqId),
  },
};

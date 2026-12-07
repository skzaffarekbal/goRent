import { IUser } from '@gorent/shared';
import { createFaq, getAllFaqs } from '../../controllers/faq.controller';
import { FaqInput } from '../../types/faq.types';

export const faqResolver = {
  Query: {
    getAllFaqs: () => getAllFaqs(),
  },
  Mutation: {
    createFaq: async (_: any, { faqInput }: { faqInput: FaqInput }, { user }: { user: IUser }) =>
      createFaq(faqInput, user?.id),
  },
};

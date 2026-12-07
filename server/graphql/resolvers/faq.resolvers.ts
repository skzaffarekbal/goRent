import { getAllFaqs } from '../../controllers/faq.controller';

export const faqResolver = {
  Query: {
    getAllFaqs: () => getAllFaqs(),
  },
  Mutation: {},
};

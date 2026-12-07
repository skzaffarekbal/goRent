import mongoose, { PopulatedDoc, Types } from 'mongoose';
import { IFaq, IUser } from '@gorent/shared';

interface IFaqDocument extends Omit<IFaq, 'user' | 'createdAt' | 'updatedAt'> {
  user: PopulatedDoc<IUser, Types.ObjectId>;
  createdAt: Date;
  updatedAt: Date;
}

const faqSchema = new mongoose.Schema<IFaqDocument>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    question: {
      type: String,
      required: true,
    },
    answer: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

const FAQ = mongoose.model<IFaqDocument>('FAQ', faqSchema);
export default FAQ;

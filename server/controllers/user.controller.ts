import crypto from 'crypto';
import catchAsyncErrors from '../middlewares/catchAsyncErrors';
import { UserInput } from '../types/user.types';
import User from '../models/user.model';
import Booking from '../models/booking.model';
import Review from '../models/review.model';
import * as bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Response } from 'express';
import { deleteImageFromCloudinary, uploadImageToCloudinary } from '../utils/cloudinary';
import { resetPasswordHTMLTemplate } from '../utils/emailTemplate';
import sendEmail from '../utils/sendEmail';
import APIFilters from '../utils/apiFilters';

export const registerUser = catchAsyncErrors(async (userInput: UserInput, res: Response) => {
  const { name, email, password, phone } = userInput;

  const user = await User.create({
    name,
    email,
    password,
    phone,
  });

  const token = jwt.sign({ _id: user?._id }, process.env.JWT_SECRET!, {
    expiresIn: process.env.JWT_TOKEN_EXPIRES as any,
  });

  res.cookie('token', token, {
    httpOnly: true,
    maxAge: Number(process.env.COOKIE_EXPIRES) * 24 * 60 * 60 * 1000,
  });

  return user;
});

export const login = catchAsyncErrors(async (email: string, password: string, res: Response) => {
  if (!email || !password) {
    throw new Error('Please enter your email and password');
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new Error('Invalid Credentials');
  }

  const isPasswordValid = await bcrypt.compare(password, user?.password);

  if (!isPasswordValid) {
    throw new Error('Invalid Credentials');
  }

  const token = jwt.sign({ _id: user?._id }, process.env.JWT_SECRET!, {
    expiresIn: process.env.JWT_TOKEN_EXPIRES as any,
  });

  res.cookie('token', token, {
    httpOnly: true,
    maxAge: Number(process.env.COOKIE_EXPIRES) * 24 * 60 * 60 * 1000,
  });

  return user;
});

export const updateUserProfile = catchAsyncErrors(
  async (userData: Partial<UserInput>, userId: string) => {
    const user = await User.findById(userId);

    if (!user) {
      throw new Error('User not found');
    }

    user?.set(userData).save();

    return true;
  },
);

export const updatePassword = catchAsyncErrors(
  async (oldPassword: string, newPassword: string, userId: string) => {
    const user = await User.findById(userId).select('+password');

    if (!user) {
      throw new Error('User not found');
    }

    const isPasswordMatched = await bcrypt.compare(oldPassword, user?.password);

    if (!isPasswordMatched) {
      throw new Error('Old Password Is Incorrect');
    }

    user.password = newPassword;
    await user.save();

    return true;
  },
);

export const uploadUserAvatar = catchAsyncErrors(async (avatar: string, userId: string) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error('User not found');
  }

  const avatarResponse = await uploadImageToCloudinary(avatar, 'goRent/avatars');

  if (user?.avatar?.public_id) {
    await deleteImageFromCloudinary(user?.avatar?.public_id);
  }

  user.avatar = {
    public_id: avatarResponse.public_id,
    url: avatarResponse.url,
  };
  await user.save();

  return true;
});

export const forgetPassword = catchAsyncErrors(async (email: string) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw new Error('User not found');
  }

  const resetToken = user.getResetPasswordToken();
  await user.save();

  const resetUrl = `${process.env.FRONTEND_URL}/password/reset/${resetToken}`;
  const message = resetPasswordHTMLTemplate(user.name, resetUrl);

  try {
    await sendEmail({
      email,
      subject: 'GoRent Password Recovery',
      message,
    });

    return true;
  } catch (error: any) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    throw new Error(error?.message);
  }
});

export const resetPassword = catchAsyncErrors(
  async (token: string, password: string, confirmPassword: string) => {
    const resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      throw new Error('Invalid or expired token');
    }

    if (password !== confirmPassword) {
      throw new Error('Passwords do not match');
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    return true;
  },
);

export const getAllUsers = catchAsyncErrors(async (page: string | number, query: string) => {
  const resPerPage = 10;
  const apiFilter = new APIFilters(User).search(query);

  let users = await apiFilter.model;
  const totalCount = users.length;

  apiFilter.pagination(page, resPerPage);
  users = await apiFilter.model.clone();

  return { users, pagination: { totalCount, resPerPage } };
});

export const deleteUser = catchAsyncErrors(async (userId: string) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  if (user?.avatar?.public_id) {
    await deleteImageFromCloudinary(user?.avatar?.public_id);
  }

  await Promise.all([Booking.deleteMany({ user: userId }), Review.deleteMany({ user: userId })]);

  await user?.deleteOne();
  return true;
});

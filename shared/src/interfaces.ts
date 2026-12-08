export const CarStatus = ['Draft', 'Active', 'Archived'] as const;
export const CarBrand = [
  'Audi',
  'BMW',
  'Ford',
  'Honda',
  'Hyundai',
  'Nissan',
  'Toyota',
  'Mercedes-Benz',
  'Volkswagen',
] as const;
export const CarCategories = ['Sedan', 'Convertible', 'SUV', 'Hatchback', 'Coupe'] as const;
export const CarFuelTypes = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'] as const;
export const CarTransmissions = ['Automatic', 'Manual', 'CVT'] as const;
export const CarDoors = [2, 4, 5, 6] as const;
export const CarSeats = [2, 4, 5, 7, 8, 9, 10, 12, 15] as const;

export const BookingPaymentMethods = ['cash', 'card'] as const;
export const BookingPaymentStatus = ['pending', 'paid', 'cancelled'] as const;

export const UserRoles = ['user', 'admin'] as const;

export interface IUser {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  role?: string[];
  avatar?: {
    public_id: string;
    url: string;
  };
  resetPasswordToken: string | undefined;
  resetPasswordExpire: Date | undefined;
  createdAt: string;
  updatedAt: string;
  getResetPasswordToken(): string;
}

export interface ICar {
  id: string;
  name: string;
  description: string;
  status: string;
  rentPerDay: number;
  address: string;
  location: {
    type: 'Point';
    coordinates: number[];
    formattedAddress: string;
    streetName?: string;
    city?: string;
    state?: string;
    stateCode?: string;
    zipcode?: string;
    country?: string;
    countryCode?: string;
  };
  images: {
    url: string;
    public_id: string;
  }[];
  reviews: IReview[];
  brand: string;
  year: number;
  transmission: string;
  doors: number;
  seats: number;
  mileage: number;
  power: number;
  fuelType: string;
  category: string;
  ratings: {
    value: number;
    count: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface IBooking {
  id: string;
  car: ICar;
  user: IUser;
  startDate: Date;
  endDate: Date;
  customer: {
    name: string;
    phone: string;
    email: string;
  };
  amount: {
    rent: number;
    discount: number;
    tax: number;
    total: number;
  };
  daysOfRent: number;
  rentPerDay: number;
  paymentInfo: {
    id: string;
    status: string;
    method: string;
  };
  additionalNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface IReview {
  id: string;
  user: IUser;
  car: ICar;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface IFaq {
  id: string;
  user: IUser;
  question: string;
  answer: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ICoupon {
  id: string;
  user: IUser;
  car: ICar;
  name: string;
  code: string;
  discountPercent: number;
  expiry: Date;
  createdAt: string;
  updatedAt: string;
}

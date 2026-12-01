import { z } from 'zod';

export const NewUpdateCarSchema = z.object({
  name: z
    .string({ required_error: 'Please enter the car name' })
    .min(3, 'Name must be at least 3 characters long')
    .max(100, 'Name must be at most 100 characters long'),
  rentPerDay: z.coerce.number({ invalid_type_error: 'Please enter rent per day' }).positive(),
  description: z
    .string()
    .min(1, 'Description is required')
    .max(1000, 'Description must be at most 1000 characters long'),
  address: z
    .string({ required_error: 'Please enter the car address' })
    .min(1, 'Address is required')
    .max(100, 'Address must be at most 100 characters long'),
  mileage: z.coerce.number({ invalid_type_error: 'Please enter mileage' }).positive(),
  power: z.coerce.number({ invalid_type_error: 'Please enter power' }).positive(),
  year: z.coerce.number({ invalid_type_error: 'Please enter year' }).positive(),
  brand: z.string().min(1, 'Please select the brand'),
  transmission: z.string().min(1, 'Please select the transmission'),
  fuelType: z.string().min(1, 'Please select the fuel type'),
  category: z.string().min(1, 'Please select the category'),
  seats: z.string().min(1, 'Please select car seats'),
  doors: z.string().min(1, 'Please select car doors'),
  status: z.string().optional(),
});

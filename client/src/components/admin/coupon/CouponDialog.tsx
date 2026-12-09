import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useState } from 'react';
import { errorWrapper, parseTimestampDate } from '@/utils/helpers';
import { useMutation } from '@apollo/client/react';
import { toast } from 'sonner';
import LoadingSpinner from '../../layout/LoadingSpinner';
import { type ICoupon } from '@gorent/shared';
import { CalendarIcon, Pencil } from 'lucide-react';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Badge } from '@/components/ui/badge';
import { CreateCouponSchema } from '@/zod-schemas/coupon.schema';
import { CREATE_COUPON_MUTATION } from '@/graphql/mutations/coupon.mutation';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';

type Props = {
  carId?: string;
  updateCouponData?: ICoupon;
  refetchCoupons: () => void;
};

type CreateCouponInput = z.infer<typeof CreateCouponSchema>;

export function CouponDialog({ carId, updateCouponData, refetchCoupons }: Props) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<CreateCouponInput>({
    resolver: zodResolver(CreateCouponSchema),
    defaultValues: updateCouponData
      ? {
          ...updateCouponData,
          expiry: new Date(parseTimestampDate(updateCouponData?.expiry?.toString())),
        }
      : {
          name: '',
          code: '',
          discountPercent: 0,
          expiry: new Date(new Date().getTime() + 1 * 24 * 60 * 60 * 1000),
        },
  });

  const [createCoupon, { loading: createCouponLoading }] = useMutation(CREATE_COUPON_MUTATION, {
    onCompleted: () => {
      toast.success('Coupon Created Successfully.');
      setIsDialogOpen(false);
      refetchCoupons();
      form.reset();
    },
  });

  //   const [updateFaq, { loading: updateFaqLoading }] = useMutation(UPDATE_FAQ_MUTATION, {
  //     onCompleted: () => {
  //       toast.success('Faq Updated Successfully.');
  //       setIsDialogOpen(false);
  //       refetchFaqs();
  //       form.reset();
  //     },
  //   });

  const submitHandler = async (data: z.infer<typeof CreateCouponSchema>) => {
    const couponInput = {
      name: data.name,
      code: data.code,
      discountPercent: data.discountPercent,
      expiry: data.expiry.toISOString(),
      car: carId,
    };
    if (updateCouponData?.id) {
      //   await errorWrapper(async () => {
      //     await updateFaq({ variables: { faqId: updateFaqData.id, faqInput } });
      //   });
    } else {
      await errorWrapper(async () => {
        await createCoupon({ variables: { couponInput } });
      });
    }
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        {updateCouponData ? (
          <Button variant={'outline'} size={'icon'} onClick={() => setIsDialogOpen(true)}>
            <Pencil className='h-4 w-4' />
          </Button>
        ) : (
          <Button onClick={() => setIsDialogOpen(true)}>Add Coupon</Button>
        )}
      </DialogTrigger>
      <DialogContent className='sm:max-w-106.25'>
        <form id='form-coupon-input' onSubmit={form.handleSubmit(submitHandler)}>
          <DialogHeader>
            <DialogTitle>{updateCouponData ? 'Update Coupon' : 'Create Coupon'}</DialogTitle>
            <DialogDescription>
              {updateCouponData ? 'Update Coupon details here.' : 'Create Coupon Details here.'}
            </DialogDescription>
          </DialogHeader>
          <div className='grid gap-4 py-4'>
            <div className='grid gap-2'>
              {updateCouponData ? (
                <span className='text-xs flex flex-col gap-1 font-semibold'>
                  Coupon ID <Badge variant={'outline'}>{updateCouponData?.id}</Badge>
                </span>
              ) : (
                ''
              )}
              <FieldGroup>
                <Controller
                  name='name'
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor='form-coupon-input-name'>Name</FieldLabel>
                      <Input
                        {...field}
                        id='form-coupon-input-name'
                        aria-invalid={fieldState.invalid}
                        placeholder='Write a Name'
                        autoComplete='name'
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
                <Controller
                  name='code'
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor='form-coupon-input-code'>Code</FieldLabel>
                      <Input
                        {...field}
                        id='form-coupon-input-code'
                        aria-invalid={fieldState.invalid}
                        placeholder='Write a Code'
                        autoComplete='code'
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
                <Controller
                  name='discountPercent'
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor='form-coupon-input-discountPercent'>
                        Discount Percentage
                      </FieldLabel>
                      <Input
                        {...field}
                        type='number'
                        id='form-coupon-input-discountPercent'
                        aria-invalid={fieldState.invalid}
                        placeholder='Write a Discount Percentage'
                        autoComplete='discountPercent'
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
                <Controller
                  name='expiry'
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor='form-coupon-input-expiry'>Expiry Date</FieldLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant={'outline'}>
                            {field.value ? (
                              format(field.value, 'PPP')
                            ) : (
                              <span>Pick Expiry Date</span>
                            )}
                            <CalendarIcon className='ml-auto h-4 w-4 opacity-50' />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className='w-auto p-0' align='start'>
                          <Calendar
                            mode='single'
                            selected={field.value}
                            onSelect={field.onChange}
                            captionLayout='dropdown'
                            disabled={(date) => date < new Date()}
                          />
                        </PopoverContent>
                      </Popover>
                      {/* <Input
                        {...field}
                        type='date'
                        id='form-coupon-input-expiry'
                        aria-invalid={fieldState.invalid}
                        placeholder='Write a Discount Percentage'
                        autoComplete='discountPercent'
                      /> */}
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
              </FieldGroup>
            </div>
          </div>
          <DialogFooter>
            <Button disabled={createCouponLoading} type='submit'>
              {createCouponLoading ? <LoadingSpinner /> : updateCouponData ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

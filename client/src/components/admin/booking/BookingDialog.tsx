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
import { errorWrapper } from '@/utils/helpers';
import { useMutation } from '@apollo/client/react';
import { toast } from 'sonner';
import LoadingSpinner from '../../layout/LoadingSpinner';
import type { IBooking } from '@gorent/shared';
import { Pencil } from 'lucide-react';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  formatAmountWithCommas,
  formatDate,
  getUserNameInitials,
  parseTimestampDate,
} from '@/utils/helpers';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { UPDATE_BOOKING_MUTATION } from '@/graphql/mutations/booking.mutation';

type Props = {
  updateBookingData: IBooking;
  refetchBookings: () => void;
};

export function BookingDialog({ updateBookingData, refetchBookings }: Props) {
  const [paymentStatus, setPaymentStatus] = useState<string>(
    updateBookingData?.paymentInfo?.status,
  );
  const [paymentMethod, setPaymentMethod] = useState<string>(
    updateBookingData?.paymentInfo?.method,
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [updateBooking, { loading }] = useMutation(UPDATE_BOOKING_MUTATION, {
    onCompleted: () => {
      toast.success('Booking Updated Successfully.');
      setIsDialogOpen(false);
      refetchBookings();
    },
  });

  const submitHandler = async () => {
    const bookingInput = {
      paymentInfo: {
        status: paymentStatus,
        method: paymentMethod,
      },
    };
    await errorWrapper(async () => {
      await updateBooking({ variables: { bookingId: updateBookingData.id, bookingInput } });
    });
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button variant={'outline'} size={'icon'} onClick={() => setIsDialogOpen(true)}>
          <Pencil className='h-4 w-4' />
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-106.25'>
        <DialogHeader>
          <DialogTitle>Update Booking</DialogTitle>
          <DialogDescription>Update booking payment status</DialogDescription>
        </DialogHeader>
        <div className='py-2'>
          <Table>
            <TableBody>
              <TableRow>
                <TableCell className='font-semibold'>Car</TableCell>
                <TableCell>
                  <>
                    {updateBookingData?.car?.name}
                    <p>
                      <Badge variant={'secondary'}>{updateBookingData?.car?.id}</Badge>
                    </p>
                  </>
                </TableCell>
              </TableRow>

              <TableRow>
                <TableCell className='font-semibold'>User</TableCell>
                <TableCell>
                  <div className='flex flex-col items-start gap-2'>
                    <div className='flex flex-row items-center gap-2'>
                      <Avatar className='h-10 w-10'>
                        <AvatarImage src={updateBookingData?.user?.avatar?.url} />
                        <AvatarFallback>
                          {getUserNameInitials(updateBookingData?.user?.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className='flex flex-col items-start'>
                        <span className='truncate max-w-30'>{updateBookingData?.user?.name}</span>
                        <span className='truncate max-w-30`'>{updateBookingData?.user?.email}</span>
                      </div>
                    </div>
                    <Badge variant={'outline'}>{updateBookingData?.user?.id}</Badge>
                  </div>
                </TableCell>
              </TableRow>

              <TableRow>
                <TableCell className='font-semibold'>Booking Date</TableCell>
                <TableCell>{parseTimestampDate(updateBookingData?.createdAt)}</TableCell>
              </TableRow>

              <TableRow>
                <TableCell className='font-semibold'>Rent Duration</TableCell>
                <TableCell>
                  {formatDate(updateBookingData?.startDate, 'MMM dd, yyyy')} -{' '}
                  {formatDate(updateBookingData?.endDate, 'MMM dd, yyyy')}
                </TableCell>
              </TableRow>

              <TableRow>
                <TableCell className='font-semibold'>Days Of Rent</TableCell>
                <TableCell>
                  {updateBookingData?.daysOfRent} Days (
                  {formatAmountWithCommas(updateBookingData?.rentPerDay)}/per day)
                </TableCell>
              </TableRow>

              <TableRow>
                <TableCell className='font-semibold'>Amount</TableCell>
                <TableCell>
                  <>
                    {formatAmountWithCommas(updateBookingData?.amount.total)}
                    <p>
                      ({formatAmountWithCommas(updateBookingData?.amount.rent)} +{' '}
                      {formatAmountWithCommas(updateBookingData?.amount.tax)} -{' '}
                      {formatAmountWithCommas(updateBookingData?.amount.discount)}) <br />
                      <span>(Rent + Tax(15%) - Discount)</span>
                    </p>
                  </>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={2}>
                  <div>
                    <p className='font-semibold mb-2'>Additional Note</p>
                    <p className='text-muted-foreground text-wrap w-full max-h-12 pr-2 overflow-scroll'>
                      {updateBookingData?.additionalNote}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
        <div className='grid gap-4'>
          <div className='grid gap-3'>
            <Label>Booking Status</Label>
            <Select value={paymentStatus} onValueChange={(value) => setPaymentStatus(value)}>
              <SelectTrigger className='w-full'>
                <SelectValue placeholder='Select a Status' />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Payment Status</SelectLabel>
                  <SelectItem value='pending'>Pending</SelectItem>
                  <SelectItem value='paid'>Paid</SelectItem>
                  <SelectItem value='cancelled'>Cancelled</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className='grid gap-3'>
            <Label>
              Payment Method{' '}
              {updateBookingData?.paymentInfo?.id && (
                <span>
                  <Badge variant={'secondary'}>{updateBookingData?.paymentInfo?.id}</Badge>
                </span>
              )}
            </Label>
            <Select
              value={paymentMethod}
              onValueChange={(value) => setPaymentMethod(value)}
              //   disabled={!!updateBookingData?.paymentInfo?.id}
            >
              <SelectTrigger className='w-full'>
                <SelectValue placeholder='Select a Method' />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Method</SelectLabel>
                  <SelectItem value='cash'>Cash</SelectItem>
                  <SelectItem value='card'>Card</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button disabled={loading} onClick={submitHandler}>
            {loading ? <LoadingSpinner /> : 'Update'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

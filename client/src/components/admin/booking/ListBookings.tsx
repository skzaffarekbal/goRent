import LoadingSpinner from '@/components/layout/LoadingSpinner';
import AdminLayout from '../AdminLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  calculateTablePaginationEnd,
  calculateTablePaginationStart,
  errorToast,
  errorWrapper,
  getUserNameInitials,
  parseTimestampDate,
} from '@/utils/helpers';
import { Receipt, Search, Trash2, X } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client/react';
import { useState } from 'react';
import type { IBooking } from '@gorent/shared';
import { Input } from '@/components/ui/input';
import CustomPagination from '@/components/layout/CustomPagination';
import { GET_ALL_BOOKINGS } from '@/graphql/queries/booking.queries';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BookingDialog } from './BookingDialog';
import { DELETE_BOOKING_MUTATION } from '@/graphql/mutations/booking.mutation';
import { toast } from 'sonner';

function ListBookings() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('query');
  const page = Number(searchParams.get('page')) || 1;
  const [searchQuery, setSearchQuery] = useState(query || '');
  const navigate = useNavigate();

  const {
    error,
    data,
    loading,
    refetch: refetchBookings,
  } = useQuery<{
    getAllBookings: {
      bookings: IBooking[];
      pagination: { resPerPage: number; totalCount: number };
    };
  }>(GET_ALL_BOOKINGS, {
    variables: {
      query,
      page,
    },
  });

  if (error) {
    errorToast(error);
  }

  const bookings = data?.getAllBookings?.bookings || [];
  const pagination = data?.getAllBookings?.pagination as { resPerPage: number; totalCount: number };

  const [deleteBooking, { loading: deleteLoading }] = useMutation(DELETE_BOOKING_MUTATION, {
    onCompleted: () => {
      refetchBookings();
      toast.success('Booking Deleted Successfully.');
    },
  });

  const deleteBookingHandler = async (bookingId: string) => {
    await errorWrapper(async () => {
      await deleteBooking({ variables: { bookingId } });
      refetchBookings();
    });
  };

  const submitHandler = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigate(`/admin/bookings?query=${searchQuery}`);
  };

  const clearSearch = () => {
    setSearchQuery('');
    navigate(`/admin/bookings`);
  };

  return (
    <AdminLayout>
      {loading ? (
        <LoadingSpinner fullScreen={true} size={60} />
      ) : (
        <div className='flex min-h-screen w-full flex-col bg-muted/40'>
          <div className='flex flex-col sm:gap-4 sm:py-4 sm:pl-14'>
            <main className='grid flex-1 item-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8'>
              <Card>
                <CardHeader className='flex flex-col md:flex-row mb-4'>
                  <div className='flex-1'>
                    <CardTitle>Bookings</CardTitle>
                    <CardDescription>View and manage all booking in the system</CardDescription>
                  </div>
                  <form onSubmit={submitHandler}>
                    <div className='relative ml-auto flex-1 md:grow-0'>
                      <Search className='absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground' />
                      <Input
                        type='search'
                        placeholder='Search by Booking ID'
                        className='w-full rounded-lg bg-background pl-8 md:w-50 lg:w-84'
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                        }}
                      />
                      {searchQuery ? (
                        <X
                          className='absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground'
                          onClick={clearSearch}
                        />
                      ) : null}
                    </div>
                  </form>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className='w-25'>ID</TableHead>
                        <TableHead>Car Name</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead className='min-w-50 text-center'>User</TableHead>
                        <TableHead>Created At</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bookings?.length ? (
                        bookings.map((booking: IBooking) => (
                          <TableRow key={booking.id}>
                            <TableCell className=''>
                              <Badge variant={'outline'}>{booking?.id}</Badge>
                            </TableCell>
                            <TableCell className='font-medium'>{booking?.car?.name}</TableCell>
                            <TableCell className='font-medium'>
                              <Badge
                                variant={
                                  booking?.paymentInfo?.status === 'cancelled'
                                    ? 'destructive'
                                    : booking?.paymentInfo?.status === 'pending'
                                      ? 'secondary'
                                      : 'default'
                                }
                              >
                                {booking?.paymentInfo?.status}
                              </Badge>
                            </TableCell>
                            <TableCell>${booking?.amount?.total}</TableCell>
                            <TableCell className='flex gap-2 min-w-50'>
                              <Avatar className='h-10 w-10'>
                                <AvatarImage src={booking?.user?.avatar?.url} />
                                <AvatarFallback>
                                  {getUserNameInitials(booking?.user?.name)}
                                </AvatarFallback>
                              </Avatar>
                              <div className='flex flex-col items-start'>
                                <span className='truncate max-w-30'>{booking?.user?.name}</span>
                                <span className='truncate max-w-30`'>{booking?.user?.email}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              {parseTimestampDate(booking?.createdAt.toString())}
                            </TableCell>
                            <TableCell>
                              <BookingDialog
                                updateBookingData={booking}
                                refetchBookings={refetchBookings}
                              />
                              <Link to={`/booking/invoice/${booking?.id}`}>
                                <Button className='ms-2' variant='default' size='icon'>
                                  <Receipt className='h-4 w-4' />
                                </Button>
                              </Link>
                              <Button
                                type='button'
                                className='ms-2'
                                variant='destructive'
                                size='icon'
                                disabled={deleteLoading}
                                onClick={() => deleteBookingHandler(booking?.id)}
                              >
                                <Trash2 className='h-4 w-4' />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={7} className='h-24 text-center bg-muted'>
                            No Bookings Found.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
                {pagination?.totalCount > 0 && (
                  <CardFooter>
                    <div className='text-xs text-muted-foreground'>
                      Showing {calculateTablePaginationStart(page, pagination?.resPerPage)}-
                      {calculateTablePaginationEnd(
                        page,
                        pagination?.resPerPage,
                        pagination?.totalCount,
                      )}{' '}
                      of <strong>{pagination?.totalCount}</strong> bookings
                    </div>
                  </CardFooter>
                )}
              </Card>
            </main>
          </div>
          <CustomPagination
            totalCount={pagination?.totalCount}
            resPerPage={pagination?.resPerPage}
          />
        </div>
      )}
    </AdminLayout>
  );
}

export default ListBookings;

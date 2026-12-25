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
  getRatingBadgeClass,
  errorWrapper,
  getUserNameInitials,
  parseTimestampDate,
} from '@/utils/helpers';
import { Search, Trash2, X } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client/react';
import { useState } from 'react';
import type { IReview } from '@gorent/shared';
import { Input } from '@/components/ui/input';
import CustomPagination from '@/components/layout/CustomPagination';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { GET_ALL_REVIEWS } from '@/graphql/queries/review.queries';
import { DELETE_REVIEW_MUTATION } from '@/graphql/mutations/review.mutation';

function ListReview() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('car');
  const page = Number(searchParams.get('page')) || 1;
  const [searchQuery, setSearchQuery] = useState(query || '');
  const navigate = useNavigate();

  const {
    error,
    data,
    loading,
    refetch: refetchReviews,
  } = useQuery<{
    getAllReviews: {
      reviews: IReview[];
      pagination: { resPerPage: number; totalCount: number };
    };
  }>(GET_ALL_REVIEWS, {
    variables: {
      ...(query && { query }),
      page,
    },
  });

  if (error) {
    errorToast(error);
  }

  const reviews = data?.getAllReviews?.reviews || [];
  const pagination = data?.getAllReviews?.pagination as { resPerPage: number; totalCount: number };

  const [deleteReview, { loading: deleteLoading }] = useMutation(DELETE_REVIEW_MUTATION, {
    onCompleted: () => {
      refetchReviews();
      toast.success('Review Deleted Successfully.');
    },
  });

  const deleteReviewHandler = async (reviewId: string) => {
    console.log(reviewId);
    await errorWrapper(async () => {
      await deleteReview({ variables: { reviewId } });
      refetchReviews();
    });
  };

  const submitHandler = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigate(`/admin/reviews?car=${searchQuery}`);
  };

  const clearSearch = () => {
    setSearchQuery('');
    navigate(`/admin/reviews`);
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
                    <CardTitle>Reviews</CardTitle>
                    <CardDescription>View and manage all reviews in the system</CardDescription>
                  </div>
                  <form onSubmit={submitHandler}>
                    <div className='relative ml-auto flex-1 md:grow-0'>
                      <Search className='absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground' />
                      <Input
                        type='search'
                        placeholder='Search by Car ID'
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
                        <TableHead>Rating</TableHead>
                        <TableHead>Comment</TableHead>
                        <TableHead className='w-25'>Car Image</TableHead>
                        <TableHead>Car</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Created At</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reviews?.length ? (
                        reviews?.map((review: IReview) => (
                          <TableRow key={review.id}>
                            <TableCell className=''>
                              <Badge variant={'outline'}>{review?.id}</Badge>
                            </TableCell>
                            <TableCell className='font-medium'>
                              <div
                                className={`text-base text-center font-bold p-1 border rounded-lg ${getRatingBadgeClass(
                                  review?.rating,
                                )}`}
                              >
                                {review?.rating ? Number(review.rating).toFixed(1) : 'N/A'}
                              </div>
                            </TableCell>
                            <TableCell className=''>
                              <div className='text-muted-foreground text-wrap w-80 pr-2 max-h-12 overflow-scroll'>
                                {review?.comment}
                              </div>
                            </TableCell>
                            <TableCell className='font-medium'>
                              {review.car.images.length > 0 ? (
                                <img
                                  src={review.car.images[0].url}
                                  alt={review.car.name}
                                  className='aspect-square rounded object-cover'
                                  height={100}
                                  width={100}
                                />
                              ) : (
                                <img
                                  src='/go-rent-car-logo.svg'
                                  className='aspect-square rounded object-cover'
                                  height={100}
                                  width={100}
                                />
                              )}
                            </TableCell>
                            <TableCell className='font-medium'>
                              <div className='flex flex-col gap-1'>
                                <span className='truncate max-w-30'>{review?.car?.name}</span>
                                <Badge variant={'outline'}>{review?.car?.id}</Badge>
                              </div>
                            </TableCell>
                            <TableCell className='min-w-50'>
                              <div className='flex gap-2'>
                                <Avatar className='h-10 w-10'>
                                  <AvatarImage src={review?.user?.avatar?.url} />
                                  <AvatarFallback>
                                    {getUserNameInitials(review?.user?.name)}
                                  </AvatarFallback>
                                </Avatar>
                                <div className='flex flex-col items-start'>
                                  <span className='truncate max-w-30'>{review?.user?.name}</span>
                                  <span className='truncate max-w-30`'>{review?.user?.email}</span>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              {parseTimestampDate(review?.createdAt.toString())}
                            </TableCell>
                            <TableCell>
                              <Button
                                type='button'
                                className='ms-2'
                                variant='destructive'
                                size='icon'
                                disabled={deleteLoading}
                                onClick={() => deleteReviewHandler(review?.id)}
                              >
                                <Trash2 className='h-4 w-4' />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={8} className='h-24 text-center bg-muted'>
                            No Reviews Found.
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

export default ListReview;

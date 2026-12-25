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
  formatDate,
  getUserNameInitials,
  parseTimestampDate,
} from '@/utils/helpers';
import { Search, Trash2, X } from 'lucide-react';
import { useMutation, useQuery } from '@apollo/client/react';
import type { ICoupon } from '@gorent/shared';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { GET_ALL_COUPONS } from '@/graphql/queries/coupon.queries';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CouponDialog } from './CouponDialog';
import { DELETE_COUPON_MUTATION } from '@/graphql/mutations/coupon.mutation';
import CustomPagination from '@/components/layout/CustomPagination';
import { useState } from 'react';
import { Input } from '@/components/ui/input';

function ListCoupon() {
  const params = useParams();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('query');
  const page = Number(searchParams.get('page')) || 1;
  const [searchQuery, setSearchQuery] = useState(query || '');
  const navigate = useNavigate();

  const {
    error,
    data,
    loading,
    refetch: refetchCoupons,
  } = useQuery<{
    getAllCoupons: { coupons: ICoupon[]; pagination: { resPerPage: number; totalCount: number } };
  }>(GET_ALL_COUPONS, {
    variables: {
      carId: params.id || null,
      page,
      query,
    },
  });

  if (error) {
    errorToast(error);
  }

  const coupons = data?.getAllCoupons?.coupons || [];
  const pagination = data?.getAllCoupons?.pagination as { resPerPage: number; totalCount: number };

  const submitHandler = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigate(`/admin/coupons${params.id ? `/${params.id}` : ''}?query=${searchQuery}`);
  };

  const clearSearch = () => {
    setSearchQuery('');
    navigate(`/admin/coupons${params.id ? `/${params.id}` : ''}`);
  };

  const [deleteCoupon, { loading: deleteLoading }] = useMutation(DELETE_COUPON_MUTATION, {
    onCompleted: () => {
      refetchCoupons();
      toast.success('Coupon Deleted Successfully.');
    },
  });

  const deleteCouponHandler = async (couponId: string) => {
    await errorWrapper(async () => {
      await deleteCoupon({ variables: { couponId } });
      refetchCoupons();
    });
  };

  return (
    <AdminLayout>
      {loading ? (
        <LoadingSpinner fullScreen={true} size={60} />
      ) : (
        <div className='flex min-h-screen w-full flex-col bg-muted/40'>
          <div className='flex flex-col sm:gap-4 sm:py-4 sm:pl-14'>
            <main className='grid flex-1 item-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8'>
              {params.id ? (
                <div className='flex items-center'>
                  <div className='ml-auto flex item-center gap-2'>
                    <CouponDialog carId={params.id} refetchCoupons={refetchCoupons} />
                  </div>
                </div>
              ) : (
                ''
              )}
              <Card>
                <CardHeader className='flex flex-col md:flex-row mb-4'>
                  <div className='flex-1'>
                    <CardTitle>Coupons</CardTitle>
                    <CardDescription>View and manage all Coupons in the system</CardDescription>
                  </div>
                  <form onSubmit={submitHandler}>
                    <div className='relative ml-auto flex-1 md:grow-0'>
                      <Search className='absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground' />
                      <Input
                        type='search'
                        placeholder='Search by Coupon ID or Name'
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
                        <TableHead>Name</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Discount</TableHead>
                        <TableHead>Expiry</TableHead>
                        {params.id ? (
                          ''
                        ) : (
                          <>
                            <TableHead>Car Image</TableHead>
                            <TableHead>Car Name</TableHead>
                          </>
                        )}
                        <TableHead>Created By</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {coupons.length > 0 ? (
                        coupons?.map((coupon: ICoupon) => (
                          <TableRow key={coupon.id}>
                            <TableCell className=''>
                              <Badge variant={'outline'}>{coupon?.id}</Badge>
                            </TableCell>
                            <TableCell className='font-medium'>{coupon?.name}</TableCell>
                            <TableCell className=''>
                              <Badge variant={'default'}>{coupon?.code}</Badge>
                            </TableCell>
                            <TableCell className='font-medium'>
                              {coupon?.discountPercent}%
                            </TableCell>
                            <TableCell>{formatDate(coupon?.expiry.toString())}</TableCell>
                            {params.id ? (
                              ''
                            ) : (
                              <>
                                <TableCell className='min-w-25'>
                                  {coupon?.car?.images?.length > 0 ? (
                                    <img
                                      src={coupon?.car?.images[0]?.url}
                                      alt={coupon?.car?.name}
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
                                    <span className='truncate max-w-30'>{coupon?.car?.name}</span>
                                    <Badge variant={'outline'}>{coupon?.car?.id}</Badge>
                                  </div>
                                </TableCell>
                              </>
                            )}
                            <TableCell className='min-w-50'>
                              <div className='flex gap-2'>
                                <Avatar className='h-10 w-10'>
                                  <AvatarImage src={coupon?.user?.avatar?.url} />
                                  <AvatarFallback>
                                    {getUserNameInitials(coupon?.user?.name)}
                                  </AvatarFallback>
                                </Avatar>
                                <div className='flex flex-col items-start'>
                                  <span className='truncate max-w-30'>{coupon?.user?.name}</span>
                                  <span className='truncate max-w-30`'>{coupon?.user?.email}</span>
                                  <span className='truncate max-w-30`'>
                                    {parseTimestampDate(coupon?.createdAt.toString())}
                                  </span>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <CouponDialog
                                updateCouponData={coupon}
                                refetchCoupons={refetchCoupons}
                              />
                              <Button
                                type='button'
                                className='ms-2'
                                variant='destructive'
                                size='icon'
                                disabled={deleteLoading}
                                onClick={() => deleteCouponHandler(coupon?.id)}
                              >
                                <Trash2 className='h-4 w-4' />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell
                            colSpan={params.id ? 7 : 9}
                            className='h-24 text-center bg-muted'
                          >
                            No Coupons Found.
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
                      of <strong>{pagination?.totalCount}</strong> Coupons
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

export default ListCoupon;

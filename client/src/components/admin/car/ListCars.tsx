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
  parseTimestampDate,
} from '@/utils/helpers';
import { Pencil, PlusCircle, Search, Tag, Trash2, X } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client/react';
import { useState } from 'react';
import { GET_ALL_CARS } from '@/graphql/queries/car.queries';
import type { ICar } from '@gorent/shared';
import { Input } from '@/components/ui/input';
import CustomPagination from '@/components/layout/CustomPagination';
import { DELETE_CAR_MUTATION } from '@/graphql/mutations/car.mutation';
import { toast } from 'sonner';

function ListCars() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('query');
  const page = Number(searchParams.get('page')) || 1;
  const [searchQuery, setSearchQuery] = useState(query || '');
  const navigate = useNavigate();

  const {
    error,
    data,
    loading,
    refetch: refetchCarData,
  } = useQuery<{
    getAllCars: { cars: ICar[]; pagination: { resPerPage: number; totalCount: number } };
  }>(GET_ALL_CARS, {
    variables: {
      query,
      page,
    },
  });

  if (error) {
    errorToast(error);
  }

  const cars = data?.getAllCars?.cars || [];
  const pagination = data?.getAllCars?.pagination as { resPerPage: number; totalCount: number };

  const [deleteCar, { loading: deleteLoading }] = useMutation(DELETE_CAR_MUTATION, {
    onCompleted: () => {
      refetchCarData();
      toast.success('Car Deleted Successfully.');
    },
  });

  const deleteCarHandler = async (carId: string) => {
    await errorWrapper(async () => {
      await deleteCar({ variables: { carId } });
    });
  };

  const submitHandler = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigate(`/admin/cars?query=${searchQuery}`);
  };

  const clearSearch = () => {
    setSearchQuery('');
    navigate(`/admin/cars`);
  };

  return (
    <AdminLayout>
      {loading ? (
        <LoadingSpinner fullScreen={true} size={60} />
      ) : (
        <div className='flex min-h-screen w-full flex-col bg-muted/40'>
          <div className='flex flex-col sm:gap-4 sm:py-4 sm:pl-14'>
            <main className='grid flex-1 item-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8'>
              <div className='flex items-center'>
                <div className='ml-auto flex item-center gap-2'>
                  <Link to='/admin/cars/new'>
                    <Button size='sm' className='h-8 gap-1'>
                      <PlusCircle className='h-3.5 w-3.5' />
                      <span className='sr-only sm:not-sr-only sm:whitespace-nowrap'>Add Car</span>
                    </Button>
                  </Link>
                </div>
              </div>
              <Card>
                <CardHeader className='flex flex-col md:flex-row mb-4'>
                  <div className='flex-1'>
                    <CardTitle>Cars</CardTitle>
                    <CardDescription>View and manage all cars in the system</CardDescription>
                  </div>
                  <form onSubmit={submitHandler}>
                    <div className='relative ml-auto flex-1 md:grow-0'>
                      <Search className='absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground' />
                      <Input
                        type='search'
                        placeholder='Search by Car ID or Keyword'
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
                        <TableHead className='hidden w-25 sm:table-cell'>Image</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className='hidden md:table-cell'>Rent Per Day</TableHead>
                        <TableHead className='hidden md:table-cell'>Created At</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {cars?.length ? (
                        cars?.map((car: ICar) => (
                          <TableRow key={car.id}>
                            <TableCell className='hidden sm:table-cell'>
                              {car.images.length > 0 ? (
                                <img
                                  src={car.images[0].url}
                                  alt={car.name}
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
                            <TableCell className='font-medium flex flex-col gap-1'>
                              <Link to={`/car/${car.id}`}>{car.name}</Link>
                              <Badge variant={'outline'}>{car?.id}</Badge>
                            </TableCell>
                            <TableCell className='font-medium'>
                              <Badge variant={'outline'}>{car?.category}</Badge>
                            </TableCell>
                            <TableCell>
                              {car?.status === 'Active' ? (
                                <Badge variant={'default'}>{car?.status}</Badge>
                              ) : (
                                <Badge variant={'destructive'}>{car?.status}</Badge>
                              )}
                            </TableCell>
                            <TableCell className='hidden md:table-cell'>
                              ${car?.rentPerDay}
                            </TableCell>
                            <TableCell className='hidden md:table-cell'>
                              {parseTimestampDate(car?.createdAt.toString())}
                            </TableCell>
                            <TableCell>
                              <Link to={`/admin/cars/${car?.id}`}>
                                <Button className='ms-2' variant='outline' size='icon'>
                                  <Pencil className='h-4 w-4' />
                                </Button>
                              </Link>
                              <Link to={`/admin/coupons/${car?.id}`}>
                                <Button className='ms-2' size='icon'>
                                  <Tag className='h-4 w-4' />
                                </Button>
                              </Link>
                              <Button
                                type='button'
                                className='ms-2'
                                variant='destructive'
                                size='icon'
                                disabled={deleteLoading}
                                onClick={() => deleteCarHandler(car?.id)}
                              >
                                <Trash2 className='h-4 w-4' />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={7} className='h-24 text-center bg-muted'>
                            No Cars Found.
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
                      of <strong>{pagination?.totalCount}</strong> cars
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

export default ListCars;

import { CircleDotDashed, Coins, DollarSign, ReceiptText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import AdminLayout from '../AdminLayout';
import { Skeleton } from '@/components/ui/skeleton';
import type { DateRange } from 'react-day-picker';
import { lazy, Suspense, useState } from 'react';
import { CarDatePicker } from '@/components/booking/CarDatePicker';
import { useQuery } from '@apollo/client/react';
import { GET_DASHBOARD_STATS } from '@/graphql/queries/booking.queries';
import { adjustDateToLocalTimeZone, errorToast, formatAmountWithCommas } from '@/utils/helpers';

const DashboardSalesChart = lazy(() =>
  import('./DashboardSalesChart').then((m) => ({ default: m.DashboardSalesChart })),
);

type DashboardStats = {
  sales: {
    date: string;
    sales: number;
    bookings: number;
  }[];
  totalSales: number;
  totalBookings: number;
  totalPaidCash: number;
  totalPaidCashBookings: number;
  totalPaidCard: number;
  totalPaidCardBookings: number;
  totalCancelledAmount: number;
  totalCancelledBookings: number;
  totalPendingAmount: number;
  totalPendingBookings: number;
};

const Dashboard = () => {
  const [dates, setDates] = useState<DateRange | undefined>({
    from: new Date(new Date().setDate(1)),
    to: new Date(),
  });

  const { data, loading, error } = useQuery<{
    getDashboardStats: DashboardStats;
  }>(GET_DASHBOARD_STATS, {
    variables: {
      startDate: adjustDateToLocalTimeZone(dates?.from),
      endDate: adjustDateToLocalTimeZone(dates?.to),
    },
    // Optional: skip the query if dates aren't selected yet
    skip: !dates?.from || !dates?.to,
  });

  if (error) {
    errorToast(error);
  }

  const stats = data?.getDashboardStats;

  return (
    <AdminLayout>
      <div className='flex flex-col'>
        <main className='flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6'>
          <div className='flex items-center'>
            <h1 className='text-lg font-semibold md:text-2xl'>Dashboard</h1>
          </div>
          <div className='flex justify-end'>
            <CarDatePicker
              dates={dates}
              onDateChange={(date) => setDates(date)}
              disabledBefore={false}
            />
          </div>

          <div className='grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4'>
            <Card>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>Total Sales</CardTitle>
                <DollarSign className='h-4 w-4 text-muted-foreground' />
              </CardHeader>
              <CardContent>
                <div className='text-3xl font-bold text-green-400'>
                  {loading ? (
                    <Skeleton className='h-8 w-full' />
                  ) : (
                    formatAmountWithCommas(
                      (stats?.totalSales || 0) - (stats?.totalCancelledAmount || 0),
                    )
                  )}
                </div>
                <div className='text-lg font-bold'>
                  {loading ? (
                    <Skeleton className='h-8 w-full' />
                  ) : (
                    `${formatAmountWithCommas(stats?.totalSales)} - ${formatAmountWithCommas(stats?.totalCancelledAmount)}`
                  )}
                </div>
                <p className='text-xs text-muted-foreground'>(Total Amount - Cancelled)</p>
                {loading ? (
                  <Skeleton className='h-8 w-full' />
                ) : (
                  <p className='text-xs text-muted-foreground'>
                    Total Bookings: {stats?.totalBookings}
                  </p>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>Cancelled Amount</CardTitle>
                <ReceiptText className='h-4 w-4 text-muted-foreground' />
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold text-red-500'>
                  {loading ? (
                    <Skeleton className='h-8 w-full' />
                  ) : (
                    formatAmountWithCommas(stats?.totalCancelledAmount)
                  )}
                </div>
                <p className='text-xs text-muted-foreground'>(Cancelled bookings amount)</p>
                {loading ? (
                  <Skeleton className='h-8 w-full' />
                ) : (
                  <p className='text-xs text-muted-foreground'>
                    {stats?.totalCancelledBookings || 'No'} Cancelled Bookings
                  </p>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>Pending Amount</CardTitle>
                <CircleDotDashed className='h-4 w-4 text-muted-foreground' />
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>
                  {loading ? (
                    <Skeleton className='h-8 w-full' />
                  ) : (
                    formatAmountWithCommas(stats?.totalPendingAmount)
                  )}
                </div>
                <p className='text-xs text-muted-foreground'>Booking Amount (Pending, Unpaid)</p>
                {loading ? (
                  <Skeleton className='h-8 w-full' />
                ) : (
                  <p className='text-xs text-muted-foreground'>
                    {stats?.totalPendingBookings || 'No'} Pending Bookings
                  </p>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>Cash & Card</CardTitle>
                <Coins className='h-4 w-4 text-muted-foreground' />
              </CardHeader>
              <CardContent>
                <div className='text-xl font-bold'>
                  {loading ? (
                    <Skeleton className='h-8 w-full' />
                  ) : (
                    formatAmountWithCommas(stats?.totalPaidCard)
                  )}
                </div>
                <p className='text-xs text-muted-foreground'>
                  {stats?.totalPaidCardBookings || 'No'} Bookings Paid with Card
                </p>
                <div className='text-xl font-bold'>
                  {loading ? (
                    <Skeleton className='h-8 w-full' />
                  ) : (
                    formatAmountWithCommas(stats?.totalPaidCash)
                  )}
                </div>
                <p className='text-xs text-muted-foreground'>
                  {stats?.totalPaidCashBookings || 'No'} Bookings Paid with Cash
                </p>
              </CardContent>
            </Card>
          </div>

          <DropdownMenuSeparator />

          {/* Dashboard Chart */}
          <Suspense fallback={<Skeleton className='h-87.5 w-full' />}>
            <DashboardSalesChart data={stats?.sales || []} dates={dates} />
          </Suspense>
        </main>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;

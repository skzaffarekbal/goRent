import Filters from '@/components/layout/Filters';
import ListHomeCars from '@/components/car/ListHomeCars';
import { useQuery } from '@apollo/client/react';
import { GET_ALL_CARS } from '@/graphql/queries/car.queries';
import type { ICar } from '@gorent/shared';
import { useSearchParams } from 'react-router-dom';
import { lazy, Suspense, useState } from 'react';
import { errorToast } from '@/utils/helpers';
import LoadingSpinner from './layout/LoadingSpinner';

const HomeMap = lazy(() => import('./map/HomeMap'));

const Home = () => {
  const [lastError, setLastError] = useState<unknown>(null);
  const [searchParams] = useSearchParams();
  const query = searchParams.get('query');

  const category = searchParams.get('category');
  const brand = searchParams.get('brand');
  const transmission = searchParams.get('transmission');
  const fuelType = searchParams.get('fuelType');

  const location = searchParams.get('location');

  const startDate = searchParams.get('startDate');
  const endDate = searchParams.get('endDate');

  const budget = searchParams.get('budget');

  const page = Number(searchParams.get('page')) || 1;

  const filters = {
    status: 'Active',
    ...(budget && { rentPerDay: { lte: Number(budget) } }),
    ...(category && { category }),
    ...(brand && { brand }),
    ...(transmission && { transmission }),
    ...(fuelType && { fuelType }),
  };

  const variables = {
    query,
    filters,
    page,
    location,
    ...(startDate && endDate && { dateFilters: { startDate, endDate } }),
  };

  const { loading, error, data } = useQuery<{
    getAllCars: { cars: ICar[]; pagination: { resPerPage: number; totalCount: number } };
  }>(GET_ALL_CARS, {
    variables,
  });

  if (error && error !== lastError) {
    setLastError(error);
    errorToast(error);
  } else if (!error && lastError) {
    setLastError(null);
  }

  return (
    <main className='my-8 grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 md:grid-cols-6 lg:grid-cols-10 xl:grid-cols-10'>
      <div className='md:col-span-2 lg:col-span-2 flex flex-col'>
        <Filters />
      </div>
      <div className='grid auto-rows-max items-start gap-4 md:gap-8 md:col-span-4 lg:col-span-4 flex flex-col'>
        <ListHomeCars
          cars={data?.getAllCars?.cars || []}
          loading={loading}
          pagination={data?.getAllCars?.pagination}
        />
      </div>
      <div className='md:col-span-6 lg:col-span-4 flex flex-col'>
        <div className='flex items-center justify-center h-screen'>
          {loading ? (
            <div className='flex items-center justify-center h-screen'>
              <LoadingSpinner fullScreen={true} size={60} />
            </div>
          ) : (
            location && (
              <Suspense fallback={<LoadingSpinner size={40} />}>
                <HomeMap cars={data?.getAllCars?.cars || []} />
              </Suspense>
            )
          )}
        </div>
        {/* Google Map Component */}
      </div>
    </main>
  );
};

export default Home;

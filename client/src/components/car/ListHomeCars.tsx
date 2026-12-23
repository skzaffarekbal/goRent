import { CardHeader, CardTitle } from '@/components/ui/card';
import CardItem from '@/components/car/CardItem';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeftRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ICar } from '@gorent/shared';
import LoadingSpinner from '@/components/layout/LoadingSpinner';
import CustomPagination from '../layout/CustomPagination';

type Props = {
  cars: ICar[];
  loading: boolean;
  pagination?: { resPerPage: number; totalCount: number };
};

const ListHomeCars = ({ cars, loading, pagination }: Props) => {
  const [searchParams] = useSearchParams();
  const location = searchParams.get('location');

  if (loading) {
    return <LoadingSpinner fullScreen={true} size={60} />;
  }

  return (
    <>
      <CardHeader className='p-0'>
        <CardTitle className='group flex items-center text-2xl p-0'>
          {location
            ? `${cars.length} Car${cars.length > 1 ? 's' : ''} near ${location}`
            : 'Rent Car for Your Next Trip'}
        </CardTitle>
        <div className='flex'>
          <Link to='/search' className='inline-block'>
            <Button variant='default' className='px-1 '>
              <ArrowLeftRight className='h-4 w-4 me-1' />
              Search cars within location/budget/dates
            </Button>
          </Link>
        </div>
      </CardHeader>
      <div className='text-sm text-muted-foreground'>
        {cars?.length ? (
          cars.map((car: ICar) => <CardItem key={car.id} car={car} />)
        ) : (
          <div className='text-center my-5 border p-5 rounded-md bg-muted'>No Car Available</div>
        )}
      </div>
      {pagination?.totalCount &&
      pagination?.resPerPage &&
      pagination?.totalCount > pagination?.resPerPage ? (
        <CustomPagination totalCount={pagination.totalCount} resPerPage={pagination.resPerPage} />
      ) : (
        ''
      )}
    </>
  );
};

export default ListHomeCars;

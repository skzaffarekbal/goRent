import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { CarFront, Cog, Fuel, MapPin, MoveRight } from 'lucide-react';
import type { ICar } from '@gorent/shared';
import { StarRating } from '@/components/ui/star-rating';

const CardItem = ({ car }: { car: ICar }) => {
  return (
    <Card className='m-2 my-4'>
      <div className='flex items-center dark:bg-card rounded-lg'>
        <div className='w-48 h-48 ml-4'>
          {car?.images[0] ? (
            <img
              src={car?.images[0].url}
              alt={'Car thumbnail'}
              className='h-full w-full object-cover rounded-md'
              fetchPriority='low'
            />
          ) : (
            <CarFront color='#e3e3e3' className='h-full w-full' />
          )}
        </div>
        <div className='px-3 flex-1'>
          <Link to={`/car/${car.id}`}>
            <h3 className='text-2xl font-bold dark:text-white'>{car?.name}</h3>
          </Link>
          <div className='my-1'>
            <Badge variant={'secondary'}>
              <MapPin className='h-2 w-2 me-1' />
              {car?.address}
            </Badge>
          </div>
          <div className='mt-1 mb-3'>
            <Badge variant='outline' className='dark:text-gray-400'>
              <CarFront className='h-2 w-2 me-1' />
              {car?.category}
            </Badge>
            <Badge variant='outline' className='ms-2 dark:text-gray-400'>
              <Fuel className='h-2 w-2 me-1' /> {car?.fuelType}
            </Badge>
            <Badge variant='outline' className='ms-2 dark:text-gray-400'>
              <Cog className='h-2 w-2 me-1' /> {car?.transmission}
            </Badge>
          </div>
          <div className='flex items-center my-2'>
            <StarRating
              rating={car?.ratings?.value}
              starRatedColor='#f1a545'
              emptyColor='#cccccc'
              numberOfStars={5}
              size={3}
            />
            <p className='ms-2 text-sm font-bold dark:text-white'>{car?.ratings?.value}</p>
            <span className='w-1 h-1 mx-1.5 rounded-full dark:bg-gray-400'></span>
            <p className='text-sm font-medium underline hover:no-underline dark:text-white'>
              {car?.ratings?.count || 'No'} reviews
            </p>
          </div>
          <div className='flex items-center justify-between mt-6'>
            <span className='text-xl font-bold dark:text-white'>
              ${car?.rentPerDay}{' '}
              <p className='text-xs font-thin dark:text-gray-400 ms-1'>rent per day</p>
            </span>
            <Button size='sm' className='px-4' asChild>
              <Link to={`/car/${car.id}`}>
                Book Now <MoveRight className='ml-3 h-3 w-3' />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default CardItem;

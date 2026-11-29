import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import * as React from 'react';
import { type DateRange } from 'react-day-picker';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useSearchParams } from 'react-router-dom';
import { cn } from 'cn';

interface Props extends React.HTMLAttributes<HTMLDivElement> {
  dates?: DateRange | undefined;
  onDateChange?: (dates: DateRange | undefined) => void;
  disableDates?: string[];
  disabledBefore?: boolean;
}

export function CarDatePicker({
  className,
  dates,
  disableDates,
  onDateChange,
  disabledBefore = true,
}: Props) {
  const [searchParams] = useSearchParams();
  const startDate = searchParams.get('startDate') || dates?.from;
  const endDate = searchParams.get('endDate') || dates?.to;

  const [date, setDate] = React.useState<DateRange | undefined>({
    from: startDate ? new Date(startDate) : undefined,
    to: endDate ? new Date(endDate) : undefined,
  });

  const handleDateChange = (newDates: DateRange | undefined) => {
    setDate(newDates);
    onDateChange?.(newDates);
  };

  const parseDisableDates = disableDates?.map((timeStamp) => new Date(parseInt(timeStamp))) || [];

  return (
    <div className={cn('grid gap-2', className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant='outline'
            id='date-picker-range'
            className={cn('justify-start text-left font-normal', !date && 'text-muted-foreground')}
          >
            <CalendarIcon className='mr-2 h-4 w-4' />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, 'LLL dd, y')} - {format(date.to, 'LLL dd, y')}
                </>
              ) : (
                format(date.from, 'LLL dd, y')
              )
            ) : (
              <span>Pick a date</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-auto p-0' align='start'>
          <Calendar
            mode='range'
            defaultMonth={date?.from}
            selected={date}
            onSelect={handleDateChange}
            numberOfMonths={2}
            disabled={[...parseDisableDates, ...(disabledBefore ? [{ before: new Date() }] : [])]}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

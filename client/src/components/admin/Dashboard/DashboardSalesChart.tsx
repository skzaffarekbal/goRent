import * as React from 'react';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import type { DateRange } from 'react-day-picker';

export const description = 'An interactive area chart';

const chartConfig = {
  dashboard: {
    label: 'Dashboard',
  },
  sales: {
    label: 'Sales',
    color: 'var(--chart-1)',
  },
  bookings: {
    label: 'Bookings',
    color: 'var(--chart-2)',
  },
} satisfies ChartConfig;

type Props = {
  data: SalesData[];
  dates?: DateRange;
};

type SalesData = {
  date: string;
  sales: number;
  bookings: number;
};

export function DashboardSalesChart({ data, dates }: Props) {
  return (
    <Card className='pt-0'>
      <CardHeader className='flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row'>
        <div className='grid flex-1 gap-1'>
          <CardTitle>Sales and No. of Bookings</CardTitle>
          <CardDescription>
            Showing Data Between{' '}
            <b>
              {dates?.from?.toLocaleDateString()} - {dates?.to?.toLocaleDateString()}
            </b>
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className='px-2 pt-4 sm:px-6 sm:pt-6'>
        <ChartContainer config={chartConfig} className='aspect-auto h-[250px] w-full'>
          <AreaChart data={data}>
            <defs>
              <linearGradient id='fillBookings' x1='0' y1='0' x2='0' y2='1'>
                <stop offset='5%' stopColor='var(--color-bookings)' stopOpacity={0.8} />
                <stop offset='95%' stopColor='var(--color-bookings)' stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id='fillSales' x1='0' y1='0' x2='0' y2='1'>
                <stop offset='5%' stopColor='var(--color-sales)' stopOpacity={0.8} />
                <stop offset='95%' stopColor='var(--color-sales)' stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey='date'
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                const date = new Date(value);
                return date.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                });
              }}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    });
                  }}
                  indicator='dot'
                />
              }
            />
            <Area
              dataKey='sales'
              type='natural'
              fill='url(#fillSales)'
              stroke='var(--color-sales)'
              stackId='a'
            />
            <Area
              dataKey='bookings'
              type='natural'
              fill='url(#fillBookings)'
              stroke='var(--color-bookings)'
              stackId='a'
            />
            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

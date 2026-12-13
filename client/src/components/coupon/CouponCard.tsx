import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { AlertMessage } from '../layout/AlertMessage';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { GET_COUPON_DETAILS } from '@/graphql/queries/coupon.queries';
import { useLazyQuery } from '@apollo/client/react';
import type { ICoupon } from '@gorent/shared';
import { updateSearchParams } from '@/utils/helpers';

type Props = {
  onCouponChange?: (discount: number) => void;
};

const CouponCard = ({ onCouponChange }: Props) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const params = useParams();
  const [coupon, setCoupon] = useState<string>(searchParams.get('coupon') || '');
  const [appliedCoupon, setAppliedCoupon] = useState<ICoupon | null>(null);

  const [getCoupon, { error }] = useLazyQuery<{ getCoupon: ICoupon }>(GET_COUPON_DETAILS, {
    fetchPolicy: 'no-cache',
  });

  const initialCouponRef = useRef(searchParams.get('coupon'));
  const onCouponChangeRef = useRef(onCouponChange);
  useEffect(() => {
    onCouponChangeRef.current = onCouponChange;
  }, [onCouponChange]);

  useEffect(() => {
    if (initialCouponRef.current && params.id) {
      getCoupon({
        variables: {
          couponCode: initialCouponRef.current,
          carId: params.id,
        },
      }).then((res) => {
        setAppliedCoupon(res.data?.getCoupon || null);
        onCouponChangeRef.current?.(res.data?.getCoupon?.discountPercent || 0);
      });
    }
  }, [getCoupon, params.id]);

  useEffect(() => {
    if (!coupon) {
      searchParams.delete('coupon');

      const path = `${window.location.pathname}?${searchParams.toString()}`;
      navigate(path);
      onCouponChangeRef.current?.(0);
    }
  }, [coupon, navigate, searchParams]);

  const submitHandler = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const newSearchParams = updateSearchParams(searchParams, 'coupon', coupon);
    const res = await getCoupon({
      variables: {
        couponCode: coupon,
        carId: params.id,
      },
    });
    setAppliedCoupon(res.data?.getCoupon || null);
    onCouponChangeRef.current?.(res.data?.getCoupon?.discountPercent || 0);
    const path = `${window.location.pathname}?${newSearchParams.toString()}`;
    navigate(path);
  };

  return (
    <Card className='mt-5'>
      <CardHeader>
        <CardTitle>Have Coupon?</CardTitle>
        <CardDescription>Enter below to avail discount</CardDescription>
      </CardHeader>
      <form onSubmit={submitHandler}>
        <CardContent>
          <div className='grid w-full items-center gap-3 my-3'>
            <div className='flex flex-col space-y-1.5'>
              <Label>Name</Label>
              <Input
                id='coupon'
                type='search'
                placeholder='Coupon Code'
                value={coupon}
                onChange={(e) => {
                  const value = e.target.value;
                  setCoupon(value);
                  if (!value) {
                    setAppliedCoupon(null);
                  }
                }}
              />
            </div>
          </div>

          {error && (
            <div className='my-2'>
              <AlertMessage title='Invalid Coupon!' description='Coupon is invalid or expired' />
            </div>
          )}

          {appliedCoupon ? (
            <div className='my-2'>
              <AlertMessage
                title='Coupon Applied!'
                description={`You have saved ${appliedCoupon.discountPercent}%`}
                success={true}
              />
            </div>
          ) : null}
        </CardContent>
        <CardFooter>
          <Button type='submit' className='w-full'>
            Apply Coupon
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};

export default CouponCard;

import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import LoadingSpinner from '@/components/layout/LoadingSpinner';
import { useReactiveVar, useSubscription } from '@apollo/client/react';
import { NEW_BOOKING_SUBSCRIPTION } from './graphql/subscriptions/booking.subscriptions';
import { userVar } from './apollo/apollo-vars';
import { toast } from 'sonner';

const Home = lazy(() => import('@/components/Home'));
const CarDetails = lazy(() => import('@/components/car/CarDetails'));
const Register = lazy(() => import('@/components/auth/Register'));
const Login = lazy(() => import('@/components/auth/Login'));
const Profile = lazy(() => import('@/components/user/Profile'));
const Dashboard = lazy(() => import('@/components/admin/Dashboard/Dashboard'));
const ForgetPassword = lazy(() => import('@/components/auth/ForgetPassword'));
const ResetPassword = lazy(() => import('@/components/auth/ResetPassword'));
const PaymentMethod = lazy(() => import('./components/payment/PaymentMethod'));
const MyBookings = lazy(() => import('./components/booking/MyBookings'));
const Invoice = lazy(() => import('./components/Invoice/Invoice'));
const Search = lazy(() => import('./components/search/Search'));
const ListCars = lazy(() => import('./components/admin/car/ListCars'));
const NewCar = lazy(() => import('./components/admin/car/NewCar'));
const UpdateCar = lazy(() => import('./components/admin/car/UpdateCar'));
const ListBookings = lazy(() => import('./components/admin/booking/ListBookings'));
const ListUsers = lazy(() => import('./components/admin/user/ListUsers'));
const ListReview = lazy(() => import('./components/admin/review/ListReview'));
const ListFaq = lazy(() => import('./components/admin/faq/ListFaq'));
const ListCoupon = lazy(() => import('./components/admin/coupon/ListCoupon'));
const NotFound = lazy(() => import('./components/layout/NotFound'));

function App() {
  const { data, error } = useSubscription<{
    newBookingAlert: {
      amount: number;
      car: string;
      message: string;
    };
  }>(NEW_BOOKING_SUBSCRIPTION);
  const loginUser = useReactiveVar(userVar);

  console.log(error);

  useEffect(() => {
    if (loginUser?.role?.includes('admin') && data?.newBookingAlert) {
      toast.info(`New Booking Worth : $${data.newBookingAlert.amount}`, {
        description: `${data.newBookingAlert.car} has been booked!`,
      });
    }
  }, [data, loginUser]);

  return (
    <BrowserRouter>
      <Header />
      <Suspense fallback={<LoadingSpinner fullScreen={true} size={60} />}>
        <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/car/:id' element={<CarDetails />} />
        <Route path='/search' element={<Search />} />

        <Route path='/register' element={<Register />} />
        <Route path='/login' element={<Login />} />
        <Route path='/forgot-password' element={<ForgetPassword />} />
        <Route path='/password/reset/:token' element={<ResetPassword />} />

        <Route
          path='/me/profile'
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path='/me/bookings'
          element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          }
        />

        <Route
          path='/booking/:id/payment_method'
          element={
            <ProtectedRoute>
              <PaymentMethod />
            </ProtectedRoute>
          }
        />

        <Route
          path='/booking/invoice/:id'
          element={
            <ProtectedRoute>
              <Invoice />
            </ProtectedRoute>
          }
        />

        <Route
          path='/admin/dashboard'
          element={
            <ProtectedRoute requiredRoles={['admin']}>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path='/admin/cars'
          element={
            <ProtectedRoute requiredRoles={['admin']}>
              <ListCars />
            </ProtectedRoute>
          }
        />

        <Route
          path='/admin/cars/new'
          element={
            <ProtectedRoute requiredRoles={['admin']}>
              <NewCar />
            </ProtectedRoute>
          }
        />

        <Route
          path='/admin/cars/:id'
          element={
            <ProtectedRoute requiredRoles={['admin']}>
              <UpdateCar />
            </ProtectedRoute>
          }
        />

        <Route
          path='/admin/bookings'
          element={
            <ProtectedRoute requiredRoles={['admin']}>
              <ListBookings />
            </ProtectedRoute>
          }
        />

        <Route
          path='/admin/users'
          element={
            <ProtectedRoute requiredRoles={['admin']}>
              <ListUsers />
            </ProtectedRoute>
          }
        />

        <Route
          path='/admin/reviews'
          element={
            <ProtectedRoute requiredRoles={['admin']}>
              <ListReview />
            </ProtectedRoute>
          }
        />

        <Route
          path='/admin/faqs'
          element={
            <ProtectedRoute requiredRoles={['admin']}>
              <ListFaq />
            </ProtectedRoute>
          }
        />

        <Route
          path='/admin/coupons/:id?'
          element={
            <ProtectedRoute requiredRoles={['admin']}>
              <ListCoupon />
            </ProtectedRoute>
          }
        />

        <Route path='*' element={<NotFound />} />
        </Routes>
      </Suspense>
      <Footer />
    </BrowserRouter>
  );
}

export default App;

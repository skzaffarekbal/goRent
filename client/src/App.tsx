import { BrowserRouter } from 'react-router-dom';
import { Routes } from 'react-router-dom';
import { Route } from 'react-router-dom';
import Home from '@/components/Home';
import CarDetails from '@/components/car/CarDetails';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Register from '@/components/auth/Register';
import Login from '@/components/auth/Login';
import Profile from '@/components/user/Profile';
import Dashboard from '@/components/admin/Dashboard/Dashboard';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import ForgetPassword from '@/components/auth/ForgetPassword';
import ResetPassword from '@/components/auth/ResetPassword';
import PaymentMethod from './components/payment/PaymentMethod';
import MyBookings from './components/booking/MyBookings';
import Invoice from './components/Invoice/Invoice';
import Search from './components/search/Search';
import ListCars from './components/admin/car/ListCars';
import NewCar from './components/admin/car/NewCar';
import UpdateCar from './components/admin/car/UpdateCar';
import ListBookings from './components/admin/booking/ListBookings';
import ListUsers from './components/admin/user/ListUsers';
import ListReview from './components/admin/review/ListReview';
import ListFaq from './components/admin/faq/ListFaq';
import ListCoupon from './components/admin/coupon/ListCoupon';
import NotFound from './components/layout/NotFound';
import { useReactiveVar, useSubscription } from '@apollo/client/react';
import { NEW_BOOKING_SUBSCRIPTION } from './graphql/subscriptions/booking.subscriptions';
import { userVar } from './apollo/apollo-vars';
import { useEffect } from 'react';
import { toast } from 'sonner';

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
      <Footer />
    </BrowserRouter>
  );
}

export default App;

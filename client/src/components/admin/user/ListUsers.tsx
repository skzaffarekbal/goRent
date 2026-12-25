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
  getUserNameInitials,
  parseTimestampDate,
} from '@/utils/helpers';
import { Search, Trash2, X } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client/react';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import CustomPagination from '@/components/layout/CustomPagination';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { GET_ALL_USERS } from '@/graphql/queries/user.queries';
import { userVar } from '@/apollo/apollo-vars';
import type { IUser } from '@gorent/shared';
import { UserDialog } from './UserDialog';
import { DELETE_USER_MUTATION } from '@/graphql/mutations/user.mutations';

function ListUsers() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('query');
  const page = Number(searchParams.get('page')) || 1;
  const [searchQuery, setSearchQuery] = useState(query || '');
  const navigate = useNavigate();
  const loginUser = useReactiveVar(userVar);

  const {
    error,
    data,
    loading,
    refetch: refetchUsers,
  } = useQuery<{
    getAllUsers: {
      users: IUser[];
      pagination: { resPerPage: number; totalCount: number };
    };
  }>(GET_ALL_USERS, {
    variables: {
      query,
      page,
    },
  });

  if (error) {
    errorToast(error);
  }

  const users = data?.getAllUsers?.users || [];
  const pagination = data?.getAllUsers?.pagination as { resPerPage: number; totalCount: number };

  const [deleteUser, { loading: deleteLoading }] = useMutation(DELETE_USER_MUTATION, {
    onCompleted: () => {
      refetchUsers();
      toast.success('User Deleted Successfully.');
    },
  });

  const deleteUserHandler = async (userId: string) => {
    await errorWrapper(async () => {
      await deleteUser({ variables: { userId } });
    });
  };

  const submitHandler = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigate(`/admin/users?query=${searchQuery}`);
  };

  const clearSearch = () => {
    setSearchQuery('');
    navigate(`/admin/users`);
  };

  return (
    <AdminLayout>
      {loading ? (
        <LoadingSpinner fullScreen={true} size={60} />
      ) : (
        <div className='flex min-h-screen w-full flex-col bg-muted/40'>
          <div className='flex flex-col sm:gap-4 sm:py-4 sm:pl-14'>
            <main className='grid flex-1 item-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8'>
              <Card>
                <CardHeader className='flex flex-col md:flex-row mb-4'>
                  <div className='flex-1'>
                    <CardTitle>Users</CardTitle>
                    <CardDescription>View and manage all users in the system</CardDescription>
                  </div>
                  <form onSubmit={submitHandler}>
                    <div className='relative ml-auto flex-1 md:grow-0'>
                      <Search className='absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground' />
                      <Input
                        type='search'
                        placeholder='Search by name or email'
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
                        <TableHead className='w-25'>Avatar</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Created At</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users?.length ? (
                        users?.map((user: IUser) => (
                          <TableRow key={user.id}>
                            <TableCell className='w-25'>
                              <Avatar className='h-10 w-10'>
                                <AvatarImage src={user?.avatar?.url} />
                                <AvatarFallback>{getUserNameInitials(user?.name)}</AvatarFallback>
                              </Avatar>
                            </TableCell>
                            <TableCell className='font-medium'>{user?.name}</TableCell>
                            <TableCell className='font-medium'>{user?.email}</TableCell>
                            <TableCell className='font-medium'>{user?.phone}</TableCell>
                            <TableCell className='flex flex-col space-y-1'>
                              {user?.role?.length
                                ? user?.role?.map((role) => (
                                    <Badge
                                      key={role}
                                      variant={role === 'admin' ? 'destructive' : 'default'}
                                    >
                                      {role.toLocaleUpperCase()}
                                    </Badge>
                                  ))
                                : ''}
                            </TableCell>
                            <TableCell>{parseTimestampDate(user?.createdAt.toString())}</TableCell>
                            <TableCell>
                              {user.id === import.meta.env.VITE_ROOT_ADMIN_ID ? null : (
                                <UserDialog updateUserData={user} refetchUsers={refetchUsers} />
                              )}
                              {loginUser?.id === user.id ||
                              user.id === import.meta.env.VITE_ROOT_ADMIN_ID ? null : (
                                <Button
                                  type='button'
                                  className='ms-2'
                                  variant='destructive'
                                  size='icon'
                                  disabled={deleteLoading}
                                  onClick={() => deleteUserHandler(user?.id)}
                                >
                                  <Trash2 className='h-4 w-4' />
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={7} className='h-24 text-center bg-muted'>
                            No Users Found.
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
                      of <strong>{pagination?.totalCount}</strong> users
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

export default ListUsers;

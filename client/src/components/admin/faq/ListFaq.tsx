import LoadingSpinner from '@/components/layout/LoadingSpinner';
import AdminLayout from '../AdminLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  errorToast,
  //   errorWrapper,
  getUserNameInitials,
  parseTimestampDate,
} from '@/utils/helpers';
import { Trash2 } from 'lucide-react';
import { useQuery } from '@apollo/client/react';
import type { IFaq } from '@gorent/shared';
// import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
// import { toast } from 'sonner';
import { GET_ALL_FAQS } from '@/graphql/queries/faq.queries';
import { FaqDialog } from './FaqDialog';

function ListFaq() {
  const {
    error,
    data,
    loading,
    refetch: refetchFaqs,
  } = useQuery<{
    getAllFaqs: IFaq[];
  }>(GET_ALL_FAQS);

  if (error) {
    errorToast(error);
  }

  const faqs = data?.getAllFaqs || [];

  //   const [deleteReview, { loading: deleteLoading }] = useMutation(DELETE_REVIEW_MUTATION, {
  //     onCompleted: () => {
  //       refetchReviews();
  //       toast.success('Review Deleted Successfully.');
  //     },
  //   });

  //   const deleteReviewHandler = async (reviewId: string) => {
  //     console.log(reviewId);
  //     await errorWrapper(async () => {
  //       await deleteReview({ variables: { reviewId } });
  //       refetchReviews();
  //     });
  //   };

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
                    <CardTitle>FAQs</CardTitle>
                    <CardDescription>View and manage all FAQs in the system</CardDescription>
                  </div>
                  <div className='relative ml-auto flex-1 md:grow-0'>
                    <FaqDialog refetchFaqs={refetchFaqs} />
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className='w-25'>ID</TableHead>
                        <TableHead>Question</TableHead>
                        <TableHead>Answer</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created By</TableHead>
                        <TableHead>Created At</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {faqs.length > 0 ? (
                        faqs?.map((faq: IFaq) => (
                          <TableRow key={faq.id}>
                            <TableCell className=''>
                              <Badge variant={'outline'}>{faq?.id}</Badge>
                            </TableCell>
                            <TableCell className='font-medium'>
                              <div className='text-muted-foreground text-wrap w-60 pr-2 max-h-12 overflow-scroll'>
                                {faq?.question}
                              </div>
                            </TableCell>
                            <TableCell className=''>
                              <div className='text-muted-foreground text-wrap w-60 pr-2 max-h-12 overflow-scroll'>
                                {faq?.answer}
                              </div>
                            </TableCell>
                            <TableCell className='font-medium'>
                              <Badge variant={faq?.isActive ? 'default' : 'destructive'}>
                                {faq?.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                            </TableCell>
                            <TableCell className='min-w-50'>
                              <div className='flex gap-2'>
                                <Avatar className='h-10 w-10'>
                                  <AvatarImage src={faq?.user?.avatar?.url} />
                                  <AvatarFallback>
                                    {getUserNameInitials(faq?.user?.name)}
                                  </AvatarFallback>
                                </Avatar>
                                <div className='flex flex-col items-start'>
                                  <span className='truncate max-w-30'>{faq?.user?.name}</span>
                                  <span className='truncate max-w-30`'>{faq?.user?.email}</span>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>{parseTimestampDate(faq?.createdAt.toString())}</TableCell>
                            <TableCell>
                              <FaqDialog updateFaqData={faq} refetchFaqs={refetchFaqs} />
                              <Button
                                type='button'
                                className='ms-2'
                                variant='destructive'
                                size='icon'
                                //   disabled={deleteLoading}
                                //   onClick={() => deleteReviewHandler(faq?.id)}
                              >
                                <Trash2 className='h-4 w-4' />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={7} className='h-24 text-center'>
                            No FAQs Found.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </main>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default ListFaq;

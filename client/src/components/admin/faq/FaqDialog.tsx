import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useState } from 'react';
import { errorWrapper } from '@/utils/helpers';
import { useMutation } from '@apollo/client/react';
import { toast } from 'sonner';
import LoadingSpinner from '../../layout/LoadingSpinner';
import { type IFaq } from '@gorent/shared';
import { Pencil } from 'lucide-react';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Controller, useForm } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { CreateFaqSchema } from '@/zod-schemas/faq.schemas';
import { CREATE_FAQ_MUTATION, UPDATE_FAQ_MUTATION } from '@/graphql/mutations/faq.mutation';
import { Textarea } from '@/components/ui/textarea';

type Props = {
  updateFaqData?: IFaq;
  refetchFaqs: () => void;
};

type CreateFaqInput = z.infer<typeof CreateFaqSchema>;

export function FaqDialog({ updateFaqData, refetchFaqs }: Props) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isActive, setIsActive] = useState(updateFaqData?.isActive || false);

  const form = useForm<z.input<typeof CreateFaqSchema>, unknown, CreateFaqInput>({
    resolver: zodResolver(CreateFaqSchema),
    defaultValues: updateFaqData ?? {
      question: '',
      answer: '',
      isActive,
    },
  });

  const [createFaq, { loading: createFaqLoading }] = useMutation(CREATE_FAQ_MUTATION, {
    onCompleted: () => {
      toast.success('Faq Created Successfully.');
      setIsDialogOpen(false);
      refetchFaqs();
      form.reset();
    },
  });

  const [updateFaq, { loading: updateFaqLoading }] = useMutation(UPDATE_FAQ_MUTATION, {
    onCompleted: () => {
      toast.success('Faq Updated Successfully.');
      setIsDialogOpen(false);
      refetchFaqs();
      form.reset();
    },
  });

  const submitHandler = async (data: z.infer<typeof CreateFaqSchema>) => {
    const faqInput = {
      question: data.question,
      answer: data.answer,
      isActive: isActive,
    };
    if (updateFaqData?.id) {
      await errorWrapper(async () => {
        await updateFaq({ variables: { faqId: updateFaqData.id, faqInput } });
      });
    } else {
      await errorWrapper(async () => {
        await createFaq({ variables: { faqInput } });
      });
    }
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        {updateFaqData ? (
          <Button variant={'outline'} size={'icon'} onClick={() => setIsDialogOpen(true)}>
            <Pencil className='h-4 w-4' />
          </Button>
        ) : (
          <Button onClick={() => setIsDialogOpen(true)}>Add FAQ</Button>
        )}
      </DialogTrigger>
      <DialogContent className='sm:max-w-106.25'>
        <form id='form-faq-input' onSubmit={form.handleSubmit(submitHandler)}>
          <DialogHeader>
            <DialogTitle>{updateFaqData ? 'Update FAQ' : 'Create FAQ'}</DialogTitle>
            <DialogDescription>
              {updateFaqData ? 'Update FAQ details here.' : 'Create FAQ Details here.'}
            </DialogDescription>
          </DialogHeader>
          <div className='grid gap-4 py-4'>
            <div className='grid gap-2'>
              {updateFaqData ? (
                <span className='text-xs flex flex-col gap-1 font-semibold'>
                  FAQ ID <Badge variant={'outline'}>{updateFaqData?.id}</Badge>
                </span>
              ) : (
                ''
              )}
              <FieldGroup>
                <Controller
                  name='question'
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor='form-faq-input-question'>Question</FieldLabel>
                      <Textarea
                        {...field}
                        id='form-faq-input-question'
                        aria-invalid={fieldState.invalid}
                        placeholder='Write a Question'
                        autoComplete='name'
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
                <Controller
                  name='answer'
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor='form-faq-input-answer'>Answer</FieldLabel>
                      <Textarea
                        {...field}
                        id='form-faq-input-answer'
                        aria-invalid={fieldState.invalid}
                        placeholder='Write an Answer'
                        autoComplete='answer'
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
                <div className='grid gap-2'>
                  <Field orientation='horizontal'>
                    <Checkbox
                      id={'isActive'}
                      checked={isActive}
                      name={'isActive'}
                      onCheckedChange={() => setIsActive(!isActive)}
                    />
                    <Label htmlFor={'isActive'}>Is Active</Label>
                  </Field>
                </div>
              </FieldGroup>
            </div>
          </div>
          <DialogFooter>
            <Button disabled={createFaqLoading || updateFaqLoading} type='submit'>
              {createFaqLoading || updateFaqLoading ? (
                <LoadingSpinner />
              ) : updateFaqData ? (
                'Update'
              ) : (
                'Create'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

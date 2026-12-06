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
import { errorWrapper, getUserNameInitials } from '@/utils/helpers';
import { useMutation } from '@apollo/client/react';
import { toast } from 'sonner';
import LoadingSpinner from '../../layout/LoadingSpinner';
import { UserRoles, type IUser } from '@gorent/shared';
import { Pencil } from 'lucide-react';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Controller, useForm } from 'react-hook-form';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { UPDATE_USER_MUTATION } from '@/graphql/mutations/user.mutations';
import { UpdateProfileSchema } from '@/zod-schemas/user.schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';

type Props = {
  updateUserData: IUser;
  refetchUsers: () => void;
};

type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;

export function UserDialog({ updateUserData, refetchUsers }: Props) {
  const [selectedRoles, setSelectedRoles] = useState<string[]>(updateUserData?.role || []);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<UpdateProfileInput>({
    resolver: zodResolver(UpdateProfileSchema),
    defaultValues: updateUserData,
  });

  const [updateUser, { loading }] = useMutation(UPDATE_USER_MUTATION, {
    onCompleted: () => {
      toast.success('User Updated Successfully.');
      setIsDialogOpen(false);
      refetchUsers();
    },
  });

  const handleCheckboxChange = (role: string) => {
    if (selectedRoles.includes(role)) {
      setSelectedRoles(selectedRoles.filter((r) => r !== role));
    } else {
      setSelectedRoles([...selectedRoles, role]);
    }
  };

  const submitHandler = async (data: z.infer<typeof UpdateProfileSchema>) => {
    const userInput = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: selectedRoles,
    };
    await errorWrapper(async () => {
      await updateUser({ variables: { userId: updateUserData.id, userInput } });
    });
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button variant={'outline'} size={'icon'} onClick={() => setIsDialogOpen(true)}>
          <Pencil className='h-4 w-4' />
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-106.25'>
        <form id='form-profile-update-input' onSubmit={form.handleSubmit(submitHandler)}>
          <DialogHeader className='flex flex-row gap-2'>
            <Avatar className='h-10 w-10'>
              <AvatarImage src={updateUserData?.avatar?.url} />
              <AvatarFallback>{getUserNameInitials(updateUserData?.name)}</AvatarFallback>
            </Avatar>
            <div>
              <DialogTitle>Update User</DialogTitle>
              <DialogDescription>Update user details status</DialogDescription>
            </div>
          </DialogHeader>
          <div className='grid gap-4 py-4'>
            <div className='grid gap-2'>
              <span className='text-xs flex flex-col gap-1 font-semibold'>
                User ID <Badge variant={'outline'}>{updateUserData?.id}</Badge>
              </span>
              <FieldGroup>
                <Controller
                  name='name'
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor='form-profile-update-input-name'>Name</FieldLabel>
                      <Input
                        {...field}
                        id='form-profile-update-input-name'
                        aria-invalid={fieldState.invalid}
                        placeholder='John Doe'
                        autoComplete='name'
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
                <Controller
                  name='email'
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor='form-profile-update-input-email'>Email</FieldLabel>
                      <Input
                        {...field}
                        id='form-profile-update-input-email'
                        aria-invalid={fieldState.invalid}
                        placeholder='johndoe@gmail.com'
                        autoComplete='email'
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
                <Controller
                  name='phone'
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor='form-profile-update-input-phone'>Phone</FieldLabel>
                      <Input
                        {...field}
                        id='form-profile-update-input-phone'
                        aria-invalid={fieldState.invalid}
                        placeholder='+1 234 567 8901'
                        autoComplete='phone'
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
                <div className='grid gap-2'>
                  <Label>Role</Label>
                  {UserRoles.map((role) => (
                    <div className='flex items-top space-x--2' key={role}>
                      <Field orientation='horizontal'>
                        <Checkbox
                          id={role}
                          value={role}
                          checked={selectedRoles.includes(role)}
                          name={role}
                          onCheckedChange={() => handleCheckboxChange(role)}
                        />
                        <Label htmlFor={role}>{role.toUpperCase()}</Label>
                      </Field>
                    </div>
                  ))}
                </div>
              </FieldGroup>
            </div>
          </div>
          <DialogFooter>
            <Button disabled={loading} type='submit'>
              {loading ? <LoadingSpinner /> : 'Update'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

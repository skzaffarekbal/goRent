import AdminLayout from '../AdminLayout';
import { ChevronLeft, Trash2, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { NewUpdateCarSchema } from '@/zod-schemas/car.schemas';
import { z } from 'zod';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  CarBrand,
  CarCategories,
  CarDoors,
  CarFuelTypes,
  CarSeats,
  CarStatus,
  CarTransmissions,
  type ICar,
} from '@gorent/shared';
import { useMutation, useQuery } from '@apollo/client/react';
import { DELETE_CAR_IMAGE_MUTATION, UPDATE_CAR_MUTATION } from '@/graphql/mutations/car.mutation';
import { toast } from 'sonner';
import { GET_ALL_CARS, GET_CAR_BY_ID } from '@/graphql/queries/car.queries';
import { errorWrapper } from '@/utils/helpers';
import LoadingSpinner from '@/components/layout/LoadingSpinner';
import { useParams } from 'react-router-dom';
import { Label } from '@/components/ui/label';

const UpdateCar = () => {
  const params = useParams();
  const navigate = useNavigate();

  const [images, setImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    data: carData,
    loading,
    error,
    refetch: refetchCarData,
  } = useQuery<{
    getCarById: ICar;
  }>(GET_CAR_BY_ID, {
    variables: {
      carId: params?.id,
    },
  });

  const car = carData?.getCarById;

  if (error) {
    toast.error(error.message);
  }

  const [updateCar, { loading: updateLoading }] = useMutation(UPDATE_CAR_MUTATION, {
    refetchQueries: [{ query: GET_ALL_CARS }],
    onCompleted: () => {
      refetchCarData();
      toast.success('Car Updated Successfully.');
      setImages([]);
    },
  });

  const [deleteCarImage, { loading: deleteCarImageLoading }] = useMutation(
    DELETE_CAR_IMAGE_MUTATION,
    {
      onCompleted: () => {
        refetchCarData();
        toast.success('Image Deleted Successfully.');
      },
    },
  );

  const form = useForm<z.infer<typeof NewUpdateCarSchema>>({
    resolver: zodResolver(NewUpdateCarSchema),
    defaultValues: {
      name: '',
      rentPerDay: 0,
      description: '',
      address: '',
      brand: '',
      transmission: '',
      seats: '',
      doors: '',
      fuelType: '',
      category: '',
      mileage: 0,
      power: 0,
      year: 0,
      status: CarStatus[0],
    },
  });

  useEffect(() => {
    if (car) {
      form.reset({
        ...car,
        seats: String(car.seats),
        doors: String(car.doors),
      });
    }
  }, [car, form]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    Array.from(files || []).forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.readyState === 2) {
          setImages((prevArray) => [...prevArray, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleImagePreviewDeletion = (image: string) => {
    setImages((prev) => prev.filter((img) => img !== image));
  };

  const handleResetFileInput = () => {
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const deleteCarImageHandler = async (imageId: string) => {
    await errorWrapper(async () => {
      await deleteCarImage({ variables: { carId: car?.id, imageId } });
    });
  };

  async function handleSubmit(data: z.infer<typeof NewUpdateCarSchema>) {
    const carInput = {
      ...data,
      doors: Number(data.doors),
      seats: Number(data.seats),
      power: Number(data.power),
      mileage: Number(data.mileage),
      year: Number(data.year),
      rentPerDay: Number(data.rentPerDay),
      images,
    };

    await errorWrapper(async () => {
      await updateCar({ variables: { carId: car?.id, carInput } });
    });
  }

  const selectClassName =
    'flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50';

  if (loading) return <LoadingSpinner fullScreen={true} size={60} />;

  return (
    <AdminLayout>
      <div className='flex min-h-screen w-full flex-col bg-muted/40 my-5'>
        <div className='flex flex-col sm:gap-4 sm:py-4 sm:pl-14'>
          <main className='grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8'>
            <div className='mx-auto grid max-w-236 flex-1 auto-rows-max gap-4'>
              <form id='form-new-car' onSubmit={form.handleSubmit(handleSubmit)}>
                <div className='flex items-center gap-4'>
                  <Button
                    type='button'
                    variant='outline'
                    size='icon'
                    className='h-7 w-7'
                    onClick={() => navigate(-1)}
                  >
                    <ChevronLeft className='h-4 w-4' />
                    <span className='sr-only'>Back</span>
                  </Button>
                  <h1 className='flex-1 shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight sm:grow-0'>
                    Update Car
                  </h1>
                  <div className='items-center gap-2 ml-auto'>
                    <Button
                      type='submit'
                      form='form-new-car'
                      className='w-30'
                      disabled={updateLoading}
                    >
                      {updateLoading ? <LoadingSpinner /> : 'Update Car'}
                    </Button>
                  </div>
                </div>

                <div className='grid gap-4 md:grid-cols-[1fr_250px] lg:grid-cols-3 lg:gap-8 my-5'>
                  <div className='grid auto-rows-max items-start gap-4 lg:col-span-2 lg:gap-8'>
                    <Card>
                      <CardHeader>
                        <CardTitle>Car Details</CardTitle>
                        <CardDescription>
                          Enter the rental car details below to update
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className='grid gap-6'>
                          <Controller
                            name='name'
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor='form-new-car-name'>Name</FieldLabel>
                                <Input
                                  {...field}
                                  id='form-new-car-name'
                                  aria-invalid={fieldState.invalid}
                                  placeholder='Audi A4'
                                  autoComplete='name'
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                              </Field>
                            )}
                          />
                          <Controller
                            name='rentPerDay'
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor='form-new-car-rentPerDay'>
                                  Rent Per Day
                                </FieldLabel>
                                <Input
                                  {...field}
                                  id='form-new-car-rentPerDay'
                                  type='number'
                                  aria-invalid={fieldState.invalid}
                                  placeholder='100'
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                              </Field>
                            )}
                          />
                          <Controller
                            name='address'
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor='form-new-car-address'>Address</FieldLabel>
                                <Input
                                  {...field}
                                  id='form-new-car-address'
                                  aria-invalid={fieldState.invalid}
                                  placeholder='128-94 Sussex St, Buffalo, NY 14215, USA'
                                  autoComplete='address'
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                              </Field>
                            )}
                          />
                          <Controller
                            name='description'
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor='form-new-car-input-description'>
                                  Description
                                </FieldLabel>
                                <Textarea
                                  {...field}
                                  id='form-new-car-input-description'
                                  aria-invalid={fieldState.invalid}
                                  placeholder='Enter a description'
                                  className='min-h-24'
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                              </Field>
                            )}
                          />
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle>Car Features / Specs</CardTitle>
                        <CardDescription>
                          Enter car features and specifications below
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className='grid gap-6'>
                          <div className='grid grid-cols-2 gap-4'>
                            <Controller
                              name='brand'
                              control={form.control}
                              render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                  <FieldLabel htmlFor='form-new-car-select-brand'>Brand</FieldLabel>
                                  <select
                                    {...field}
                                    id='form-new-car-select-brand'
                                    aria-invalid={fieldState.invalid}
                                    className={selectClassName}
                                  >
                                    <option value='' disabled>
                                      Select brand
                                    </option>
                                    {CarBrand.map((brand) => (
                                      <option key={brand} value={brand}>
                                        {brand}
                                      </option>
                                    ))}
                                  </select>
                                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                              )}
                            />
                            <Controller
                              name='transmission'
                              control={form.control}
                              render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                  <FieldLabel htmlFor='form-new-car-select-transmission'>
                                    Transmission
                                  </FieldLabel>
                                  <select
                                    {...field}
                                    id='form-new-car-select-transmission'
                                    aria-invalid={fieldState.invalid}
                                    className={selectClassName}
                                  >
                                    <option value='' disabled>
                                      Select transmission
                                    </option>
                                    {CarTransmissions.map((transmission) => (
                                      <option key={transmission} value={transmission}>
                                        {transmission}
                                      </option>
                                    ))}
                                  </select>
                                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                              )}
                            />
                          </div>
                          <div className='grid grid-cols-2 gap-4'>
                            <Controller
                              name='seats'
                              control={form.control}
                              render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                  <FieldLabel htmlFor='form-new-car-select-seats'>Seats</FieldLabel>
                                  <select
                                    {...field}
                                    id='form-new-car-select-seats'
                                    aria-invalid={fieldState.invalid}
                                    className={selectClassName}
                                  >
                                    <option value='' disabled>
                                      Select seats
                                    </option>
                                    {CarSeats.map((seats) => (
                                      <option key={seats} value={String(seats)}>
                                        {seats}
                                      </option>
                                    ))}
                                  </select>
                                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                              )}
                            />
                            <Controller
                              name='doors'
                              control={form.control}
                              render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                  <FieldLabel htmlFor='form-new-car-select-doors'>Doors</FieldLabel>
                                  <select
                                    {...field}
                                    id='form-new-car-select-doors'
                                    aria-invalid={fieldState.invalid}
                                    className={selectClassName}
                                  >
                                    <option value='' disabled>
                                      Select doors
                                    </option>
                                    {CarDoors.map((doors) => (
                                      <option key={doors} value={String(doors)}>
                                        {doors}
                                      </option>
                                    ))}
                                  </select>
                                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                              )}
                            />
                          </div>
                          <div className='grid grid-cols-2 gap-4'>
                            <Controller
                              name='fuelType'
                              control={form.control}
                              render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                  <FieldLabel htmlFor='form-new-car-select-fuelType'>
                                    Fuel Type
                                  </FieldLabel>
                                  <select
                                    {...field}
                                    id='form-new-car-select-fuelType'
                                    aria-invalid={fieldState.invalid}
                                    className={selectClassName}
                                  >
                                    <option value='' disabled>
                                      Select fuel type
                                    </option>
                                    {CarFuelTypes.map((fuelType) => (
                                      <option key={fuelType} value={fuelType}>
                                        {fuelType}
                                      </option>
                                    ))}
                                  </select>
                                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                              )}
                            />
                            <Controller
                              name='category'
                              control={form.control}
                              render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                  <FieldLabel htmlFor='form-new-car-select-category'>
                                    Category
                                  </FieldLabel>
                                  <select
                                    {...field}
                                    id='form-new-car-select-category'
                                    aria-invalid={fieldState.invalid}
                                    className={selectClassName}
                                  >
                                    <option value='' disabled>
                                      Select category
                                    </option>
                                    {CarCategories.map((category) => (
                                      <option key={category} value={category}>
                                        {category}
                                      </option>
                                    ))}
                                  </select>
                                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                              )}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle>Further Details</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className='grid gap-4'>
                          <div className='grid grid-cols-2 gap-4'>
                            <Controller
                              name='mileage'
                              control={form.control}
                              render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                  <FieldLabel htmlFor='form-new-car-input-mileage'>
                                    Mileage
                                  </FieldLabel>
                                  <Input
                                    {...field}
                                    id='form-new-car-input-mileage'
                                    type='number'
                                    aria-invalid={fieldState.invalid}
                                    placeholder='3000'
                                  />
                                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                              )}
                            />
                            <Controller
                              name='power'
                              control={form.control}
                              render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                  <FieldLabel htmlFor='form-new-car-input-power'>
                                    Power (CC)
                                  </FieldLabel>
                                  <Input
                                    {...field}
                                    id='form-new-car-input-power'
                                    type='number'
                                    aria-invalid={fieldState.invalid}
                                    placeholder='1800'
                                  />
                                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                              )}
                            />
                          </div>
                          <div className='grid grid-cols-2 gap-4'>
                            <Controller
                              name='year'
                              control={form.control}
                              render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                  <FieldLabel htmlFor='form-new-car-input-year'>Year</FieldLabel>
                                  <Input
                                    {...field}
                                    id='form-new-car-input-year'
                                    type='number'
                                    aria-invalid={fieldState.invalid}
                                    placeholder='2022'
                                  />
                                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                              )}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                  <div className='grid auto-rows-max items-start gap-4 lg:gap-8'>
                    <Card>
                      <CardHeader>
                        <CardTitle>Car Status</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className='grid gap-6'>
                          <div className='grid gap-3'>
                            <Controller
                              name='status'
                              control={form.control}
                              render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                  <FieldLabel htmlFor='form-new-car-select-status'>
                                    Status
                                  </FieldLabel>
                                  <select
                                    {...field}
                                    id='form-new-car-select-status'
                                    aria-invalid={fieldState.invalid}
                                    className={selectClassName}
                                  >
                                    {CarStatus.map((status) => (
                                      <option key={status} value={status}>
                                        {status}
                                      </option>
                                    ))}
                                  </select>
                                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                              )}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card className='overflow-hidden'>
                      <CardHeader>
                        <CardTitle>Car Images</CardTitle>
                        <CardDescription>Select car images below to upload</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className='grid gap-2'>
                          <div className='grid grid-cols-3 gap-2'>
                            {images.map((image, index) => (
                              <div className='relative border' key={index}>
                                <img
                                  alt='Car Images'
                                  className='aspect-square w-full rounded-md object-cover'
                                  height='84'
                                  src={image}
                                  width='84'
                                />
                                <span
                                  className='absolute top-0 right-0 p-1 bg-rose-700 cursor-pointer'
                                  onClick={() => handleImagePreviewDeletion(image)}
                                >
                                  <X color='white' className='h-4 w-4' />
                                </span>
                              </div>
                            ))}
                            <div
                              className='flex aspect-square w-full items-center justify-center rounded-md border border-dashed'
                              onClick={() => fileInputRef.current?.click()}
                            >
                              <Upload className='h-4 w-4 text-muted-foreground' />
                              <span className='sr-only'>Upload</span>
                            </div>

                            <Input
                              type='file'
                              ref={fileInputRef}
                              accept='image/*'
                              multiple
                              className='hidden'
                              onChange={handleFileChange}
                              onClick={handleResetFileInput}
                            />
                          </div>
                        </div>

                        {car?.images?.length ? (
                          <div className='mt-20'>
                            <Label className=''>Car Images</Label>
                            <div className='grid gap-2 mt-2'>
                              <div className='grid grid-cols-3 gap-2'>
                                {car?.images?.map((image: { url: string; public_id: string }) => (
                                  <div className='relative border' key={image.public_id}>
                                    <img
                                      alt='Car Images'
                                      className='aspect-square w-full rounded-md object-cover'
                                      height='84'
                                      src={image.url}
                                      width='84'
                                    />
                                    <span
                                      className='absolute top-0 right-0 p-1 bg-rose-700 cursor-pointer'
                                      onClick={() =>
                                        !deleteCarImageLoading &&
                                        deleteCarImageHandler(image?.public_id)
                                      }
                                    >
                                      {deleteCarImageLoading ? (
                                        <LoadingSpinner />
                                      ) : (
                                        <Trash2 color='white' className='h-4 w-4' />
                                      )}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        ) : (
                          ''
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </form>
            </div>
          </main>
        </div>
      </div>
    </AdminLayout>
  );
};

export default UpdateCar;

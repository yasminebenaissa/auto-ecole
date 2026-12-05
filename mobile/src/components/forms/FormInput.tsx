import React from 'react';
import { Control, Controller, FieldValues, Path } from 'react-hook-form';
import { CustomInput, InputProps } from '../common/CustomInput';

type Props<F extends FieldValues> = Omit<InputProps, 'value' | 'onChangeText' | 'error'> & { control: Control<F>; name: Path<F> };

export function FormInput<F extends FieldValues>({ control, name, ...rest }: Props<F>) {
  return (
    <Controller control={control} name={name}
      render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
        <CustomInput {...rest} value={(value as string) ?? ''} onChangeText={onChange} onBlur={onBlur} error={error?.message} />)} />
  );
}

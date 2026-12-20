import { ValueTransformer } from 'typeorm';

export const bigintNumberTransformer: ValueTransformer = {
  to: (value: number | null | undefined) => (value === undefined ? undefined : value),
  from: (value: string | number | null | undefined) =>
    value === null || value === undefined ? null : Number(value),
};

import { Transform } from 'class-transformer';

// Removes spaces, tabs and new lines at both ends of a string,
// so a title made only of spaces becomes '' and fails the length check.
export const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );

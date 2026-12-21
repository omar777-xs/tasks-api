import { Prisma } from '../generated/prisma/client';

// Prisma error codes: https://www.prisma.io/docs/orm/reference/error-reference
export const isUniqueViolation = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';

export const isForeignKeyViolation = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003';

// The row to update or delete was not there (deleted by another request in the meantime)
export const isRecordNotFound = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025';

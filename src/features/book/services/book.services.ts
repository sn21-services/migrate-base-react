import { useMutation } from '@tanstack/react-query';
import type { CreateBookPayload, UpdateBookPayload } from '../types/book.type';
import { CreateBooks, DeletedBook, UpdateBook } from '../api/book.api';

export const useCreateBook = () => {
  return useMutation({
    mutationFn: (newBook: CreateBookPayload) => CreateBooks(newBook),
  });
};

export const useUpdateBook = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateBookPayload }) =>
      UpdateBook(id, data),
  });
};

export const useDeletedBook = () => {
  return useMutation({
    mutationFn: (id: number) => DeletedBook(id),
  });
};

import type { AxiosResponse } from 'axios';
import type {
  BookItem,
  CreateBookPayload,
  GetBookParams,
  UpdateBookPayload,
} from '../types/book.type';
import { instanceApi } from '@/api/base-api';
import { BooksEndPoint } from '../constants/book.endpoint';

export const GetBooks = (
  params?: GetBookParams
): Promise<AxiosResponse<BookItem[]>> =>
  instanceApi.get(BooksEndPoint.GET_LIST, { params });

export const GetBookById = (id: number): Promise<AxiosResponse<BookItem>> =>
  instanceApi.get(BooksEndPoint.GET_DETAIL(id));

export const CreateBooks = (
  payload: CreateBookPayload
): Promise<AxiosResponse<BookItem>> =>
  instanceApi.post(BooksEndPoint.ADD_BOOK, payload);

export const UpdateBook = (
  id: number,
  data: UpdateBookPayload
): Promise<AxiosResponse<BookItem>> =>
  instanceApi.patch(BooksEndPoint.UPDATE_BOOK(id), data);

export const DeletedBook = (id: number): Promise<AxiosResponse<void>> =>
  instanceApi.delete(BooksEndPoint.DELETED_BOOK(id));

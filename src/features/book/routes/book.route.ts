import type { RouteItemDef } from '@/types/routes.types';
import { BookPathEnum } from '../constants/book.path';
import { lazy } from 'react';

const BOOKS_SCREEN: RouteItemDef = {
  id: 'BOOKS',
  path: BookPathEnum.BOOKS,
  Component: lazy(() => import('@/features/book/screen/book')),
};
export const BOOK_ROUTE = [BOOKS_SCREEN];

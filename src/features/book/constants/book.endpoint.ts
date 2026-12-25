export const BooksEndPoint = {
  GET_LIST: '/books',
  GET_DETAIL: (id: number) => `/books/${id}`,
  ADD_BOOK: '/books',
  UPDATE_BOOK: (id: number) => `/books/${id}`,
  DELETED_BOOK: (id: number) => `/books/${id}`,
} as const;

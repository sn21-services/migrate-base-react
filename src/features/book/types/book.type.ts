export type BookItem = {
  id: number;
  title: string;
  author: string;
  price: number;
};

export type CreateBookPayload = Omit<BookItem, 'id'>;

export type UpdateBookPayload = Partial<CreateBookPayload>;

export type GetBookParams = {
  q?: string;
  page?: number;
  limit?: number;
};

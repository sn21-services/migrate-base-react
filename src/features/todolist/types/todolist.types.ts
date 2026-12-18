export type TodoList = {
  id: number; // Hoặc number (ở JS/TS runtime đều chạy được, nhưng để đồng bộ thì giữ theo project của bạn)
  jobName: string;
  description: string;
  status: boolean;
};

export type TodoFormValues = Omit<TodoList, 'id'>;

export type params = {
  q?: string;
  status?: 'all' | 'completed' | 'pending';
  limit?: number;
  page?: number;
};

export type TodoListResponse = {
  data: TodoList[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
};

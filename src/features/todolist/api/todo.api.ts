import type { AxiosRequestConfig, AxiosResponse } from 'axios';
import type {
  params,
  TodoFormValues,
  TodoList,
  TodoListResponse,
} from '../types/todolist.types';
import { instanceApi } from '@/api/base-api';
import { TodoEndPoints } from '../constants/todo.endpoints';

type CustomAxiosConfig = AxiosRequestConfig & {
  custom?: {
    isFormData?: boolean;
    skipSnakeCase?: boolean;
  };
};

export const TodoListApi = (
  params?: params
): Promise<AxiosResponse<TodoListResponse>> => {
  return instanceApi.get(TodoEndPoints.GET_LIST, { params });
};

export const getTodoDetailApi = (
  id: number
): Promise<AxiosResponse<TodoList>> => {
  return instanceApi.get(TodoEndPoints.GET_DETAIL(id));
};

export const createTodoApi = (
  data: TodoFormValues
): Promise<AxiosResponse<TodoList>> => {
  const config: CustomAxiosConfig = {
    custom: { skipSnakeCase: true },
  };
  return instanceApi.post(TodoEndPoints.CREATE, data, config);
};

export const updateTodoApi = (
  id: number,
  data: Partial<TodoList>
): Promise<AxiosResponse<TodoList>> => {
  const config: CustomAxiosConfig = {
    custom: { skipSnakeCase: true },
  };
  return instanceApi.put(TodoEndPoints.UPDATE(id), data, config);
};

export const deletedTodoApi = (id: number): Promise<AxiosResponse> => {
  return instanceApi.delete(TodoEndPoints.DELETE(id));
};

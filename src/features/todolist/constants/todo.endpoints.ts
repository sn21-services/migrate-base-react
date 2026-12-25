export const TodoEndPoints = {
  GET_LIST: '/jobs',
  GET_DETAIL: (id: number) => `/jobs/${id}`,
  CREATE: '/jobs',
  UPDATE: (id: number) => `/jobs/${id}`,
  DELETE: (id: number) => `/jobs/${id}`,
};
